import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { createClient } from '@supabase/supabase-js'

import {
  estimateBlueprintTargets,
  DEFAULT_COMMISSION_PER_SALE
} from '@/lib/planning/blueprint'
import {
  generateDeterministicRecommendations
} from '@/lib/planning/recommendation-engine'
import { budgetManager } from '@/lib/ai/cost-control'

interface GenerateRequestBody {
  plan?: {
    periodDays?: number
    commissionTarget?: number
    commissionPerSale?: number
  }
}

async function getAuthenticatedContext(request: Request) {
  const supabase = createRouteHandlerClient({ cookies })
  const authHeader = request.headers.get('authorization')

  let { data: { user } } = await supabase.auth.getUser()
  let dbClient: ReturnType<typeof createRouteHandlerClient> | ReturnType<typeof createClient> = supabase

  if (!user && authHeader?.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim()
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

    if (token && serviceKey && supabaseUrl) {
      const serviceClient = createClient(supabaseUrl, serviceKey, {
        auth: { persistSession: false }
      })
      const { data, error } = await serviceClient.auth.getUser(token)
      if (!error && data?.user) {
        user = data.user
        dbClient = serviceClient
      }
    }
  }

  if (!user) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }

  return { user, dbClient }
}

export async function POST(request: Request) {
  try {
    const context = await getAuthenticatedContext(request)

    if ('error' in context) {
      return context.error
    }

    const { user, dbClient } = context
    const body = (await request.json().catch(() => ({}))) as GenerateRequestBody

    const { data: membership } = await dbClient
      .from('memberships')
      .select('organization_id, organizations(name)')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    let organizationId = membership?.organization_id ?? null
    const organizationName = membership?.organizations?.name

    if (!organizationId) {
      const { data: userRecord } = await dbClient
        .from('users')
        .select('primary_organization_id')
        .eq('id', user.id)
        .maybeSingle()

      organizationId = userRecord?.primary_organization_id ?? null
    }

    if (!organizationId) {
      return NextResponse.json({ error: 'Usuário sem organização vinculada' }, { status: 400 })
    }

    const periodDays = Math.max(15, body.plan?.periodDays ?? 90)
    const commissionTarget = Math.max(0, body.plan?.commissionTarget ?? 60000)
    const commissionPerSale = Math.max(1, body.plan?.commissionPerSale ?? DEFAULT_COMMISSION_PER_SALE)

    const estimation = estimateBlueprintTargets(commissionTarget, commissionPerSale)
    const recommendations = generateDeterministicRecommendations({
      estimation: { ...estimation, periodDays },
      periodDays,
      organizationName
    }).slice(0, 3)

    const estimatedCost = 0.01
    const budgetCheck = await budgetManager.canMakeRequest(estimatedCost, organizationId)

    if (!budgetCheck.allowed) {
      return NextResponse.json({
        success: false,
        reason: budgetCheck.reason || 'Budget exceeded'
      }, { status: 402 })
    }

    await dbClient
      .from('ai_recommendations')
      .delete()
      .eq('user_id', user.id)
      .eq('organization_id', organizationId)
      .eq('status', 'pending')

    if (recommendations.length > 0) {
      const payload = recommendations.map((rec) => ({
        user_id: user.id,
        organization_id: organizationId,
        type: rec.type,
        title: rec.title,
        description: rec.description,
        impact: rec.impact,
        effort: rec.effort,
        estimated_improvement: rec.estimatedImprovement ?? null,
        status: 'pending'
      }))

      const { error: insertError } = await dbClient
        .from('ai_recommendations')
        .insert(payload)

      if (insertError) {
        throw insertError
      }
    }

    await budgetManager.trackCost(estimatedCost, {
      operation_type: 'other',
      model: 'deterministic',
      provider: 'template',
      organization_id: organizationId,
      user_id: user.id,
      feature: 'planning_recommendations'
    } as any)

    return NextResponse.json({
      success: true,
      recommendations
    })
  } catch (error) {
    console.error('Error generating planning recommendations:', error)
    return NextResponse.json({ error: 'Failed to generate recommendations' }, { status: 500 })
  }
}

