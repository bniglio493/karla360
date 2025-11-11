import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { createClient } from '@supabase/supabase-js'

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

    const { data: membership } = await dbClient
      .from('memberships')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    let organizationId = membership?.organization_id ?? null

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

    const tables = [
      'ai_recommendations',
      'daily_tasks',
      'sprint_metrics',
      'sprint_tasks',
      'sprints',
      'user_goals'
    ]

    for (const table of tables) {
      const { error } = await dbClient
        .from(table)
        .delete()
        .eq('user_id', user.id)
        .eq('organization_id', organizationId)

      if (error) {
        throw error
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error resetting planning data:', error)
    return NextResponse.json({ error: 'Failed to reset planning data' }, { status: 500 })
  }
}




