/**
 * API: /api/analytics/ai-costs
 * Analytics de custos de IA
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Verificar autenticação
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Buscar organization_id do usuário
    const { data: userData } = await supabase
      .from('users')
      .select('organization_id')
      .eq('id', user.id)
      .single()

    if (!userData?.organization_id) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    const organizationId = userData.organization_id
    const today = new Date().toISOString().split('T')[0]
    const thisMonth = today.substring(0, 7)

    // Custos de hoje
    const { data: todayData, error: todayError } = await supabase
      .from('ai_usage_costs')
      .select('*')
      .eq('organization_id', organizationId)
      .gte('date', today)

    if (todayError) throw todayError

    // Custos do mês
    const { data: monthData, error: monthError } = await supabase
      .from('ai_usage_costs')
      .select('*')
      .eq('organization_id', organizationId)
      .gte('date', `${thisMonth}-01`)

    if (monthError) throw monthError

    // Processar dados
    const todayTotal = todayData?.reduce((sum, item) => sum + parseFloat(item.cost as any), 0) || 0
    const monthTotal = monthData?.reduce((sum, item) => sum + parseFloat(item.cost as any), 0) || 0

    const todayByOperation = (todayData || []).reduce((acc, item) => {
      if (!acc[item.operation_type]) {
        acc[item.operation_type] = { cost: 0, requests: 0 }
      }
      acc[item.operation_type].cost += parseFloat(item.cost)
      acc[item.operation_type].requests += 1
      return acc
    }, {} as Record<string, any>)

    const monthByOperation = (monthData || []).reduce((acc, item) => {
      if (!acc[item.operation_type]) {
        acc[item.operation_type] = { cost: 0, requests: 0 }
      }
      acc[item.operation_type].cost += parseFloat(item.cost)
      acc[item.operation_type].requests += 1
      return acc
    }, {} as Record<string, any>)

    const monthByDay = (monthData || []).reduce((acc, item) => {
      const date = item.date
      if (!acc[date]) {
        acc[date] = { cost: 0, requests: 0 }
      }
      acc[date].cost += parseFloat(item.cost)
      acc[date].requests += 1
      return acc
    }, {} as Record<string, any>)

    const monthByDayArray = Object.entries(monthByDay).map(([date, data]: [string, any]) => ({
      date,
      cost: data.cost,
      requests: data.requests
    })).sort((a, b) => a.date.localeCompare(b.date))

    // Limites
    const dailyLimit = parseFloat(process.env.AI_DAILY_LIMIT || '10')
    const monthlyLimit = parseFloat(process.env.AI_MONTHLY_LIMIT || '200')

    return NextResponse.json({
      today: {
        total_cost: todayTotal,
        total_requests: todayData?.length || 0,
        average_cost: todayData?.length ? todayTotal / todayData.length : 0,
        by_operation: todayByOperation
      },
      month: {
        total_cost: monthTotal,
        total_requests: monthData?.length || 0,
        average_cost: monthData?.length ? monthTotal / monthData.length : 0,
        by_operation: monthByOperation,
        by_day: monthByDayArray
      },
      limits: {
        daily_limit: dailyLimit,
        monthly_limit: monthlyLimit,
        daily_used_percent: (todayTotal / dailyLimit) * 100,
        monthly_used_percent: (monthTotal / monthlyLimit) * 100
      }
    })

  } catch (error: any) {
    console.error('Error fetching AI costs analytics:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

