/**
 * Serviço para buscar métricas reais do dashboard Admin
 * 
 * Este serviço substitui dados mockados por dados reais do Supabase,
 * seguindo a FASE 1.1 do Plano de Estabilização para Produção.
 * 
 * @module services/dashboard/get-admin-metrics
 */

import { createClient } from '@/lib/supabase/client'
import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Interface para as métricas do dashboard Admin
 */
export interface AdminMetrics {
  revenue: {
    total: number
    monthly: number
    growth: number
    byPlan: {
      CORRETOR: number
      IMOBILIARIA: number
      BROKER: number
    }
  }
  users: {
    total: number
    active: number
    newThisMonth: number
    growth: number
    byType: {
      CORRETOR: number
      IMOBILIARIA: number
      BROKER: number
    }
  }
  usage: {
    totalMessages: number
    totalLeads: number
    totalProperties: number
    aiTokens: number
    storageUsed: number
  }
  performance: {
    avgResponseTime: number
    systemUptime: number
    errorRate: number
    customerSatisfaction: number
  }
  monthlyTrends: {
    month: string
    revenue: number
    users: number
    leads: number
    messages: number
  }[]
  topFeatures: {
    name: string
    usage: number
    satisfaction: number
  }[]
}

/**
 * Opções para buscar métricas admin
 */
export interface GetAdminMetricsOptions {
  timeRange?: '7d' | '30d' | '90d' | '1y'
  supabase?: SupabaseClient
}

/**
 * Calcula receita total das assinaturas ativas
 */
async function calculateRevenue(
  supabase: SupabaseClient
): Promise<{
  total: number
  monthly: number
  byPlan: { CORRETOR: number; IMOBILIARIA: number; BROKER: number }
}> {
  try {
    // Buscar todas as assinaturas ativas
    const { data: subscriptions } = await supabase
      .from('subscriptions')
      .select('id, plan_type, status, metadata')
      .eq('status', 'active')

    if (!subscriptions || subscriptions.length === 0) {
      return {
        total: 0,
        monthly: 0,
        byPlan: { CORRETOR: 0, IMOBILIARIA: 0, BROKER: 0 }
      }
    }

    // Valores baseados nos planos reais do Stripe (stripe-products.json)
    const planPrices: Record<string, number> = {
      CORRETOR_BASIC: 97,
      CORRETOR_PRO: 197,
      CORRETOR_PREMIUM: 397,
      IMOBILIARIA_STARTER: 497,
      IMOBILIARIA_GROWTH: 997,
      IMOBILIARIA_ENTERPRISE: 1997,
      BROKER_STANDARD: 1497,
      BROKER_PROFESSIONAL: 2997,
      BROKER_ENTERPRISE: 5000
    }

    let total = 0
    let monthly = 0
    const byPlan = { CORRETOR: 0, IMOBILIARIA: 0, BROKER: 0 }

    // Calcular receita por assinatura
    subscriptions.forEach((sub) => {
      const planType = sub.plan_type || ''
      const price = planPrices[planType] || 0

      // Categorizar por tipo de plano
      if (planType.startsWith('CORRETOR')) {
        byPlan.CORRETOR += price
      } else if (planType.startsWith('IMOBILIARIA')) {
        byPlan.IMOBILIARIA += price
      } else if (planType.startsWith('BROKER')) {
        byPlan.BROKER += price
      }

      // Receita total acumulada (todas as assinaturas)
      total += price
      
      // Receita mensal (apenas assinaturas ativas)
      if (sub.status === 'active') {
        monthly += price
      }
    })

    return { total, monthly, byPlan }
  } catch (error) {
    console.error('Error calculating revenue:', error)
    return {
      total: 0,
      monthly: 0,
      byPlan: { CORRETOR: 0, IMOBILIARIA: 0, BROKER: 0 }
    }
  }
}

/**
 * Calcula métricas de usuários
 */
async function calculateUserMetrics(
  supabase: SupabaseClient
): Promise<{
  total: number
  active: number
  newThisMonth: number
  growth: number
  byType: { CORRETOR: number; IMOBILIARIA: number; BROKER: number }
}> {
  try {
    const today = new Date()
    const firstDayThisMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    const firstDayLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1)
    const lastDayLastMonth = new Date(today.getFullYear(), today.getMonth(), 0)

    // Total de usuários
    const { count: totalUsers } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)

    // Usuários novos este mês
    const { count: newThisMonth } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)
      .gte('created_at', firstDayThisMonth.toISOString())

    // Usuários no mês anterior
    const { count: usersLastMonth } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)
      .gte('created_at', firstDayLastMonth.toISOString())
      .lte('created_at', lastDayLastMonth.toISOString())

    // Calcular crescimento
    const growth =
      usersLastMonth && usersLastMonth > 0
        ? Math.round(((newThisMonth || 0) - usersLastMonth) / usersLastMonth * 100 * 10) / 10
        : newThisMonth && newThisMonth > 0 ? 100 : 0

    // Usuários por tipo - mapear baseado no tipo de assinatura da organização
    // Buscar organizações e suas assinaturas para categorizar usuários
    const { data: orgSubscriptions } = await supabase
      .from('subscriptions')
      .select('organization_id, plan_type')
      .eq('status', 'active')

    const orgTypeMap = new Map<string, 'CORRETOR' | 'IMOBILIARIA' | 'BROKER'>()
    
    if (orgSubscriptions) {
      orgSubscriptions.forEach((sub) => {
        const planType = sub.plan_type || ''
        if (planType.startsWith('CORRETOR')) {
          orgTypeMap.set(sub.organization_id, 'CORRETOR')
        } else if (planType.startsWith('IMOBILIARIA')) {
          orgTypeMap.set(sub.organization_id, 'IMOBILIARIA')
        } else if (planType.startsWith('BROKER')) {
          orgTypeMap.set(sub.organization_id, 'BROKER')
        }
      })
    }

    // Contar usuários por tipo baseado na organização
    const { data: memberships } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('is_active', true)

    const byType = { CORRETOR: 0, IMOBILIARIA: 0, BROKER: 0 }

    if (memberships) {
      memberships.forEach((membership) => {
        const orgType = orgTypeMap.get(membership.organization_id)
        if (orgType) {
          byType[orgType]++
        } else {
          // Se não tem assinatura, assumir como CORRETOR (padrão)
          byType.CORRETOR++
        }
      })
    }

    return {
      total: totalUsers || 0,
      active: totalUsers || 0, // Assumindo que is_active=true são ativos
      newThisMonth: newThisMonth || 0,
      growth,
      byType
    }
  } catch (error) {
    console.error('Error calculating user metrics:', error)
    return {
      total: 0,
      active: 0,
      newThisMonth: 0,
      growth: 0,
      byType: { CORRETOR: 0, IMOBILIARIA: 0, BROKER: 0 }
    }
  }
}

/**
 * Calcula métricas de uso do sistema
 */
async function calculateUsageMetrics(
  supabase: SupabaseClient
): Promise<{
  totalMessages: number
  totalLeads: number
  totalProperties: number
  aiTokens: number
  storageUsed: number
}> {
  try {
    const [messagesResult, leadsResult, propertiesResult] = await Promise.all([
      // Total de mensagens
      supabase
        .from('messages')
        .select('*', { count: 'exact', head: true }),

      // Total de leads
      supabase
        .from('leads')
        .select('*', { count: 'exact', head: true }),

      // Total de propriedades
      supabase
        .from('properties')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true)
    ])

    // AI Tokens - se não houver tabela específica, retornar 0 por enquanto
    // TODO: Implementar quando tiver tabela de tracking de tokens
    const aiTokens = 0

    // Storage - calcular aproximadamente por mensagens com mídia
    // TODO: Implementar cálculo real de storage
    const storageUsed = 0

    return {
      totalMessages: messagesResult.count || 0,
      totalLeads: leadsResult.count || 0,
      totalProperties: propertiesResult.count || 0,
      aiTokens,
      storageUsed
    }
  } catch (error) {
    console.error('Error calculating usage metrics:', error)
    return {
      totalMessages: 0,
      totalLeads: 0,
      totalProperties: 0,
      aiTokens: 0,
      storageUsed: 0
    }
  }
}

/**
 * Calcula tendências mensais
 */
async function calculateMonthlyTrends(
  supabase: SupabaseClient
): Promise<
  Array<{
    month: string
    revenue: number
    users: number
    leads: number
    messages: number
  }>
> {
  try {
    const trends = []
    const today = new Date()
    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

    // Buscar últimos 6 meses
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1)
      const nextMonthDate = new Date(today.getFullYear(), today.getMonth() - i + 1, 1)
      const monthName = monthNames[monthDate.getMonth()]

      const [leadsResult, messagesResult, usersResult] = await Promise.all([
        // Leads do mês
        supabase
          .from('leads')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', monthDate.toISOString())
          .lt('created_at', nextMonthDate.toISOString()),

        // Mensagens do mês
        supabase
          .from('messages')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', monthDate.toISOString())
          .lt('created_at', nextMonthDate.toISOString()),

        // Usuários criados no mês
        supabase
          .from('users')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', monthDate.toISOString())
          .lt('created_at', nextMonthDate.toISOString())
      ])

      // Receita do mês (assumindo valores baseados em assinaturas)
      // TODO: Buscar receita real do Stripe para cada mês
      const revenue = 0 // Placeholder - precisa implementar busca real do Stripe

      trends.push({
        month: monthName,
        revenue,
        users: usersResult.count || 0,
        leads: leadsResult.count || 0,
        messages: messagesResult.count || 0
      })
    }

    return trends
  } catch (error) {
    console.error('Error calculating monthly trends:', error)
    return []
  }
}

/**
 * Calcula crescimento de receita mensal
 */
async function calculateRevenueGrowth(
  monthlyRevenue: number,
  supabase: SupabaseClient
): Promise<number> {
  try {
    const today = new Date()
    const firstDayThisMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    const firstDayLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1)
    const lastDayLastMonth = new Date(today.getFullYear(), today.getMonth(), 0)

    // TODO: Buscar receita do mês anterior real do Stripe
    // Por enquanto, retornar 0
    return 0
  } catch (error) {
    console.error('Error calculating revenue growth:', error)
    return 0
  }
}

/**
 * Busca métricas reais do dashboard Admin
 * 
 * @param options - Opções para buscar métricas (timeRange opcional)
 * @returns Promise com as métricas do dashboard admin
 * 
 * @example
 * ```typescript
 * const metrics = await getAdminDashboardMetrics({
 *   timeRange: '30d'
 * })
 * ```
 */
export async function getAdminDashboardMetrics(
  options: GetAdminMetricsOptions = {}
): Promise<AdminMetrics> {
  const supabase = options.supabase || createClient()
  const timeRange = options.timeRange || '30d'

  try {
    // Executar queries em paralelo para melhor performance
    const [revenue, users, usage, monthlyTrends] = await Promise.all([
      calculateRevenue(supabase),
      calculateUserMetrics(supabase),
      calculateUsageMetrics(supabase),
      calculateMonthlyTrends(supabase)
    ])

    // Calcular crescimento de receita
    const revenueGrowth = await calculateRevenueGrowth(revenue.monthly, supabase)

    // Performance metrics - valores mockados por enquanto (precisa implementar monitoramento real)
    // TODO: Implementar métricas reais de performance quando tiver sistema de monitoramento
    const performance = {
      avgResponseTime: 1.2, // TODO: Buscar de logs/monitoramento
      systemUptime: 99.9, // TODO: Calcular de logs
      errorRate: 0.1, // TODO: Calcular de logs
      customerSatisfaction: 4.7 // TODO: Buscar de feedback/surveys
    }

    // Top features - valores mockados por enquanto
    // TODO: Implementar tracking de uso de features
    const topFeatures = [
      { name: 'CRM Kanban', usage: 95, satisfaction: 4.8 },
      { name: 'WhatsApp Integration', usage: 90, satisfaction: 4.6 },
      { name: 'AI Coach', usage: 85, satisfaction: 4.7 },
      { name: 'Analytics Dashboard', usage: 80, satisfaction: 4.5 },
      { name: 'Lead Scoring', usage: 75, satisfaction: 4.4 },
      { name: 'Calendar Sync', usage: 70, satisfaction: 4.3 }
    ]

    const metrics: AdminMetrics = {
      revenue: {
        total: revenue.total,
        monthly: revenue.monthly,
        growth: revenueGrowth,
        byPlan: revenue.byPlan
      },
      users: {
        total: users.total,
        active: users.active,
        newThisMonth: users.newThisMonth,
        growth: users.growth,
        byType: users.byType
      },
      usage: {
        totalMessages: usage.totalMessages,
        totalLeads: usage.totalLeads,
        totalProperties: usage.totalProperties,
        aiTokens: usage.aiTokens,
        storageUsed: usage.storageUsed
      },
      performance,
      monthlyTrends,
      topFeatures
    }

    return metrics
  } catch (error) {
    console.error('Error fetching admin dashboard metrics:', error)
    // Retornar métricas zeradas em caso de erro para não quebrar a UI
    return {
      revenue: {
        total: 0,
        monthly: 0,
        growth: 0,
        byPlan: { CORRETOR: 0, IMOBILIARIA: 0, BROKER: 0 }
      },
      users: {
        total: 0,
        active: 0,
        newThisMonth: 0,
        growth: 0,
        byType: { CORRETOR: 0, IMOBILIARIA: 0, BROKER: 0 }
      },
      usage: {
        totalMessages: 0,
        totalLeads: 0,
        totalProperties: 0,
        aiTokens: 0,
        storageUsed: 0
      },
      performance: {
        avgResponseTime: 0,
        systemUptime: 0,
        errorRate: 0,
        customerSatisfaction: 0
      },
      monthlyTrends: [],
      topFeatures: []
    }
  }
}

