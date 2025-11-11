/**
 * API: /api/admin/ai-credits
 * Gerenciamento de créditos de IA para organizações (painel admin)
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

type AdminSession = {
  isAdmin?: boolean
  email?: string
  loginTime?: string
}

function getAdminSession(request: NextRequest): AdminSession | null {
  const cookie = request.cookies.get('admin_session')
  if (!cookie?.value) return null
  try {
    const decoded = decodeURIComponent(cookie.value)
    return JSON.parse(decoded)
  } catch (error) {
    console.warn('Failed to parse admin_session cookie', error)
    return null
  }
}

function ensureAdminAccess(request: NextRequest): { ok: true; session: AdminSession | null } | { ok: false } {
  const session = getAdminSession(request)
  if (session?.isAdmin) {
    return { ok: true, session }
  }
  return { ok: false }
}

// ============================================================================
// GET: Buscar saldos de créditos de IA
// ============================================================================
export async function GET(request: NextRequest) {
  try {
    const access = ensureAdminAccess(request)
    if (!access.ok) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = createServiceClient()
    const searchParams = request.nextUrl.searchParams
    const organizationId = searchParams.get('organization_id')

    let query = supabase
      .from('ai_credit_balances')
      .select('*')

    if (organizationId) {
      query = query.eq('organization_id', organizationId)
    }

    const { data: balances, error } = await query.order('organization_name', { ascending: true })
    if (error) throw error

    const credits = (balances || []).map((row) => ({
      organization_id: row.organization_id,
      organization_name: row.organization_name,
      credits_purchased: Number(row.credits_purchased ?? 0),
      credits_used: Number(row.credits_used ?? 0),
      credits_remaining: Number(row.credits_remaining ?? 0),
      last_purchase_at: row.last_purchase_at,
      last_usage_at: row.last_usage_at,
      last_transaction_at: row.last_transaction_at,
      total_transactions: Number(row.total_transactions ?? 0),
    }))

    const summary = credits.reduce(
      (acc, item) => {
        acc.totalPurchased += item.credits_purchased
        acc.totalUsed += item.credits_used
        acc.totalRemaining += item.credits_remaining
        return acc
      },
      { totalPurchased: 0, totalUsed: 0, totalRemaining: 0 }
    )

    return NextResponse.json({
      success: true,
      data: {
        credits,
        summary,
      },
    })
  } catch (error: any) {
    console.error('Error fetching AI credits:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

// ============================================================================
// POST: Registrar créditos para uma organização
// ============================================================================
export async function POST(request: NextRequest) {
  try {
    const access = ensureAdminAccess(request)
    if (!access.ok) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const {
      organization_id,
      amount,
      credit_type = 'purchase',
      description,
      user_id,
      metadata,
    } = body ?? {}

    if (!organization_id || typeof amount !== 'number' || Number.isNaN(amount)) {
      return NextResponse.json(
        { success: false, error: 'organization_id and numeric amount are required' },
        { status: 400 }
      )
    }

    if (amount <= 0) {
      return NextResponse.json(
        { success: false, error: 'amount must be greater than zero' },
        { status: 400 }
      )
    }

    if (!['purchase', 'bonus', 'adjustment'].includes(credit_type)) {
      return NextResponse.json(
        { success: false, error: 'Invalid credit_type' },
        { status: 400 }
      )
    }

    const supabase = createServiceClient()
    const adminMetadata = {
      source: 'admin_panel',
      admin_email: access.session?.email ?? null,
      ...((metadata && typeof metadata === 'object') ? metadata : {}),
    }

    const { error } = await supabase
      .from('ai_credit_transactions')
      .insert({
        organization_id,
        user_id: user_id ?? null,
        credit_change: Math.abs(amount),
        credit_type,
        description: description || 'Créditos adicionados via painel admin',
        metadata: adminMetadata,
        created_by: user_id ?? null,
      })

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error registering AI credits:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

