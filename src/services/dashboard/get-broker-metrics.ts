/**
 * Serviço para buscar métricas reais do dashboard Broker
 * 
 * Este serviço substitui dados mockados por dados reais do Supabase,
 * seguindo a FASE 1.1 do Plano de Estabilização para Produção.
 * 
 * @module services/dashboard/get-broker-metrics
 */

import { createClient } from '@/lib/supabase/client'
import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Interface para as métricas do dashboard Broker
 */
export interface BrokerMetrics {
  totalRevenue: number
  revenueGrowth: number
  totalUsers: number
  usersGrowth: number
  totalOrganizations: number
  organizationsGrowth: number
  averagePerformance: number
  performanceGrowth: number
  revenueData: {
    month: string
    revenue: number
    growth: number
  }[]
  organizationPerformance: {
    name: string
    revenue: number
    users: number
    performance: number
    growth: number
  }[]
  userGrowthData: {
    month: string
    users: number
    newUsers: number
  }[]
}

/**
 * Opções para buscar métricas broker
 */
export interface GetBrokerMetricsOptions {
  userId?: string
  organizationId?: string
  timeRange?: '7d' | '30d' | '90d' | '1y'
  supabase?: SupabaseClient
}

/**
 * Busca a organização do broker (usuário com role BROKER)
 */
async function getBrokerOrganization(
  supabase: SupabaseClient,
  userId: string
): Promise<string | null> {
  try {
    // Buscar organização do broker via memberships
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id, role')
      .eq('user_id', userId)
      .eq('is_active', true)
      .maybeSingle()

    if (membership?.organization_id) {
      return membership.organization_id
    }

    return null
  } catch (error) {
    console.error('Error fetching broker organization:', error)
    return null
  }
}

/**
 * Calcula receita total de todas as organizações filiadas ao broker
 */
async function calculateBrokerRevenue(
  supabase: SupabaseClient,
  brokerOrgId: string
): Promise<number> {
  try {
    // Receita é calculada a partir de assinaturas das organizações
    // Buscar todas as organizações vinculadas (via relações ou metadata)
    // Por enquanto, vamos buscar receita das organizações que têm assinaturas
    const { data: subscriptions } = await supabase
      .from('subscriptions')
      .select('plan_type, status')
      .eq('status', 'active')

    if (!subscriptions || subscriptions.length === 0) {
      return 0
    }

    // Valores baseados nos planos reais do Stripe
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

    return subscriptions.reduce((sum, sub) => {
      const price = planPrices[sub.plan_type || ''] || 0
      return sum + price
    }, 0)
  } catch (error) {
    console.error('Error calculating broker revenue:', error)
    return 0
  }
}

/**
 * Calcula crescimento de receita mensal
 */
async function calculateRevenueGrowth(
  supabase: SupabaseClient,
  currentRevenue: number
): Promise<number> {
  try {
    const today = new Date()
    const firstDayThisMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    const firstDayLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1)
    const lastDayLastMonth = new Date(today.getFullYear(), today.getMonth(), 0)

    // Buscar assinaturas do mês atual
    const { count: subscriptionsThisMonth } = await supabase
      .from('subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active')
      .gte('created_at', firstDayThisMonth.toISOString())

    // Buscar assinaturas do mês anterior
    const { count: subscriptionsLastMonth } = await supabase
      .from('subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active')
      .gte('created_at', firstDayLastMonth.toISOString())
      .lte('created_at', lastDayLastMonth.toISOString())

    if (!subscriptionsLastMonth || subscriptionsLastMonth === 0) {
      return subscriptionsThisMonth && subscriptionsThisMonth > 0 ? 100 : 0
    }

    return Math.round(((subscriptionsThisMonth || 0) - subscriptionsLastMonth) / subscriptionsLastMonth * 100 * 10) / 10
  } catch (error) {
    console.error('Error calculating revenue growth:', error)
    return 0
  }
}

/**
 * Busca organizações filiadas ao broker
 */
async function getBrokerOrganizations(
  supabase: SupabaseClient,
  brokerOrgId: string
): Promise<number> {
  try {
    // Por enquanto, contar organizações com assinaturas ativas
    // TODO: Implementar relação real broker-organization quando houver
    const { count } = await supabase
      .from('subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active')

    return count || 0
  } catch (error) {
    console.error('Error fetching broker organizations:', error)
    return 0
  }
}

/**
 * Calcula performance média das organizações
 */
async function calculateAveragePerformance(
  supabase: SupabaseClient
): Promise<number> {
  try {
    // Performance baseada em leads WON vs total leads
    const { count: totalLeads } = await supabase
      .from('leads')
      .select('*', { count: 'exact', head: true })

    const { count: wonLeads } = await supabase
      .from('leads')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'WON')

    if (!totalLeads || totalLeads === 0) {
      return 0
    }

    return Math.round((wonLeads || 0) / totalLeads * 100 * 10) / 10
  } catch (error) {
    console.error('Error calculating average performance:', error)
    return 0
  }
}

/**
 * Calcula dados de receita mensal
 */
async function calculateRevenueData(
  supabase: SupabaseClient
): Promise<Array<{ month: string; revenue: number; growth: number }>> {
  try {
    const trends = []
    const today = new Date()
    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

    // Buscar últimos 6 meses
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1)
      const nextMonthDate = new Date(today.getFullYear(), today.getMonth() - i + 1, 1)
      const monthName = monthNames[monthDate.getMonth()]

      // Receita baseada em assinaturas ativas naquele mês
      // Por enquanto, usar placeholder - precisa implementar histórico de receita
      const revenue = 0 // TODO: Buscar receita real do Stripe por mês

      const prevMonthRevenue = i > 0 ? 0 : 0 // TODO: Receita do mês anterior
      const growth = prevMonthRevenue > 0 
        ? Math.round(((revenue - prevMonthRevenue) / prevMonthRevenue * 100) * 10) / 10
        : 0

      trends.push({
        month: monthName,
        revenue,
        growth
      })
    }

    return trends
  } catch (error) {
    console.error('Error calculating revenue data:', error)
    return []
  }
}

/**
 * Calcula performance por organização
 */
async function calculateOrganizationPerformance(
  supabase: SupabaseClient
): Promise<Array<{
  name: string
  revenue: number
  users: number
  performance: number
  growth: number
}>> {
  try {
    // Buscar organizações com assinaturas
    const { data: subscriptions } = await supabase
      .from('subscriptions')
      .select('organization_id, plan_type')
      .eq('status', 'active')
      .limit(10)

    if (!subscriptions || subscriptions.length === 0) {
      return []
    }

    const orgIds = subscriptions.map(s => s.organization_id)
    
    // Buscar dados das organizações
    const { data: organizations } = await supabase
      .from('organizations')
      .select('id, name')
      .in('id', orgIds)

    const planPrices: Record<string, number> = {
      CORRETOR_BASIC: 97,
      CORRETOR_PRO: 197,
      CORRETOR_PREMIUM: 397,
      IMOBILIARIA_STARTER: 497,
      IMOBILIARIA_GROWTH: 997,
      IMOBILIARIA_ENTERPRISE: 1997
    }

    const performances = []

    for (const org of organizations || []) {
      const sub = subscriptions.find(s => s.organization_id === org.id)
      const revenue = planPrices[sub?.plan_type || ''] || 0

      // Contar usuários da organização
      const { count: userCount } = await supabase
        .from('memberships')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', org.id)
        .eq('is_active', true)

      // Calcular performance (leads WON / total leads)
      const { count: totalLeads } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', org.id)

      const { count: wonLeads } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', org.id)
        .eq('status', 'WON')

      const performance = totalLeads && totalLeads > 0
        ? Math.round(((wonLeads || 0) / totalLeads) * 100)
        : 0

      performances.push({
        name: org.name || 'Sem nome',
        revenue,
        users: userCount || 0,
        performance,
        growth: 0 // TODO: Implementar cálculo de crescimento
      })
    }

    // Ordenar por performance
    return performances.sort((a, b) => b.performance - a.performance)
  } catch (error) {
    console.error('Error calculating organization performance:', error)
    return []
  }
}

/**
 * Calcula dados de crescimento de usuários
 */
async function calculateUserGrowthData(
  supabase: SupabaseClient
): Promise<Array<{ month: string; users: number; newUsers: number }>> {
  try {
    const trends = []
    const today = new Date()
    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

    // Buscar últimos 6 meses
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1)
      const nextMonthDate = new Date(today.getFullYear(), today.getMonth() - i + 1, 1)
      const monthName = monthNames[monthDate.getMonth()]

      // Total de usuários até aquele mês
      const { count: totalUsers } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true)
        .lte('created_at', nextMonthDate.toISOString())

      // Novos usuários naquele mês
      const { count: newUsers } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true)
        .gte('created_at', monthDate.toISOString())
        .lt('created_at', nextMonthDate.toISOString())

      trends.push({
        month: monthName,
        users: totalUsers || 0,
        newUsers: newUsers || 0
      })
    }

    return trends
  } catch (error) {
    console.error('Error calculating user growth data:', error)
    return []
  }
}

/**
 * Busca métricas reais do dashboard Broker
 * 
 * @param options - Opções para buscar métricas
 * @returns Promise com as métricas do dashboard broker
 */
export async function getBrokerDashboardMetrics(
  options: GetBrokerMetricsOptions = {}
): Promise<BrokerMetrics> {
  const supabase = options.supabase || createClient()

  try {
    // Buscar organização do broker se userId fornecido
    let brokerOrgId = options.organizationId
    if (!brokerOrgId && options.userId) {
      brokerOrgId = await getBrokerOrganization(supabase, options.userId) || undefined
    }

    // Executar queries em paralelo
    const [
      totalRevenue,
      totalUsers,
      totalOrganizations,
      averagePerformance
    ] = await Promise.all([
      calculateBrokerRevenue(supabase, brokerOrgId || ''),
      supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true),
      getBrokerOrganizations(supabase, brokerOrgId || ''),
      calculateAveragePerformance(supabase)
    ])

    // Calcular métricas de crescimento
    const [revenueGrowth, usersGrowth, organizationsGrowth, performanceGrowth] = await Promise.all([
      calculateRevenueGrowth(supabase, totalRevenue),
      // Growth de usuários (comparar mês atual vs anterior)
      (async () => {
        const today = new Date()
        const firstDayThisMonth = new Date(today.getFullYear(), today.getMonth(), 1)
        const firstDayLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1)
        const lastDayLastMonth = new Date(today.getFullYear(), today.getMonth(), 0)

        const { count: usersThisMonth } = await supabase
          .from('users')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true)
          .lte('created_at', firstDayThisMonth.toISOString())

        const { count: usersLastMonth } = await supabase
          .from('users')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true)
          .lte('created_at', lastDayLastMonth.toISOString())

        if (!usersLastMonth || usersLastMonth === 0) {
          return usersThisMonth && usersThisMonth > 0 ? 100 : 0
        }

        return Math.round(((usersThisMonth || 0) - usersLastMonth) / usersLastMonth * 100 * 10) / 10
      })(),
      // Growth de organizações
      0, // TODO: Implementar
      // Growth de performance
      0 // TODO: Implementar
    ])

    // Calcular dados de gráficos
    const [revenueData, organizationPerformance, userGrowthData] = await Promise.all([
      calculateRevenueData(supabase),
      calculateOrganizationPerformance(supabase),
      calculateUserGrowthData(supabase)
    ])

    const metrics: BrokerMetrics = {
      totalRevenue,
      revenueGrowth,
      totalUsers: totalUsers.count || 0,
      usersGrowth,
      totalOrganizations,
      organizationsGrowth,
      averagePerformance,
      performanceGrowth,
      revenueData,
      organizationPerformance,
      userGrowthData
    }

    return metrics
  } catch (error) {
    console.error('Error fetching broker dashboard metrics:', error)
    // Retornar métricas zeradas em caso de erro
    return {
      totalRevenue: 0,
      revenueGrowth: 0,
      totalUsers: 0,
      usersGrowth: 0,
      totalOrganizations: 0,
      organizationsGrowth: 0,
      averagePerformance: 0,
      performanceGrowth: 0,
      revenueData: [],
      organizationPerformance: [],
      userGrowthData: []
    }
  }
}

