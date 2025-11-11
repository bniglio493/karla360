/**
 * Serviço para buscar métricas reais do dashboard Leadership (Grupos dentro da Imobiliária)
 * 
 * Este serviço substitui dados mockados por dados reais do Supabase,
 * seguindo a FASE 1.1 do Plano de Estabilização para Produção.
 * 
 * @module services/dashboard/get-leadership-metrics
 */

import { createClient } from '@/lib/supabase/client'
import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Interface para as métricas do dashboard Leadership
 */
export interface LeadershipMetrics {
  totalAgents: number
  monthlyLeads: number
  conversionRate: number
  groupPerformance: number
  topPerformer: {
    name: string
    performance: number
  } | null
  newThisMonth: number
  topAgents: Array<{
    id: string
    name: string
    leads: number
    conversions: number
    performance: number
    rank: number
  }>
}

/**
 * Opções para buscar métricas leadership
 */
export interface GetLeadershipMetricsOptions {
  userId: string
  organizationId?: string
  supabase?: SupabaseClient
}

/**
 * Busca o grupo de liderança do usuário
 */
async function getLeadershipGroup(
  supabase: SupabaseClient,
  userId: string
): Promise<{ groupId: string; organizationId: string } | null> {
  try {
    // Buscar grupo onde o usuário é o líder
    const { data: group } = await supabase
      .from('leadership_groups')
      .select('id, organization_id')
      .eq('leader_id', userId)
      .eq('is_active', true)
      .maybeSingle()

    if (group) {
      return {
        groupId: group.id,
        organizationId: group.organization_id
      }
    }

    return null
  } catch (error) {
    console.error('Error fetching leadership group:', error)
    return null
  }
}

/**
 * Busca membros (agentes) do grupo
 */
async function getGroupAgents(
  supabase: SupabaseClient,
  groupId: string
): Promise<string[]> {
  try {
    // Buscar agentes do grupo (via tabela group_agents ou memberships com metadata)
    // Por enquanto, buscar via memberships com role AGENT na mesma organização
    const group = await supabase
      .from('leadership_groups')
      .select('organization_id')
      .eq('id', groupId)
      .single()

    if (!group.data) {
      return []
    }

    // Buscar todos os membros com role AGENT na organização
    // TODO: Quando houver tabela group_agents, usar ela
    const { data: memberships } = await supabase
      .from('memberships')
      .select('user_id')
      .eq('organization_id', group.data.organization_id)
      .eq('role', 'AGENT')
      .eq('is_active', true)

    return memberships?.map(m => m.user_id) || []
  } catch (error) {
    console.error('Error fetching group agents:', error)
    return []
  }
}

/**
 * Busca métricas reais do dashboard Leadership
 * 
 * @param options - Opções para buscar métricas (userId obrigatório)
 * @returns Promise com as métricas do dashboard leadership
 */
export async function getLeadershipDashboardMetrics(
  options: GetLeadershipMetricsOptions
): Promise<LeadershipMetrics> {
  const supabase = options.supabase || createClient()

  try {
    // Buscar grupo do líder
    const groupInfo = await getLeadershipGroup(supabase, options.userId)
    
    if (!groupInfo) {
      console.warn('User is not a leader of any group')
      return {
        totalAgents: 0,
        monthlyLeads: 0,
        conversionRate: 0,
        groupPerformance: 0,
        topPerformer: null,
        newThisMonth: 0,
        topAgents: []
      }
    }

    const { groupId, organizationId } = groupInfo

    // Buscar agentes do grupo
    const agentIds = await getGroupAgents(supabase, groupId)

    if (agentIds.length === 0) {
      return {
        totalAgents: 0,
        monthlyLeads: 0,
        conversionRate: 0,
        groupPerformance: 0,
        topPerformer: null,
        newThisMonth: 0,
        topAgents: []
      }
    }

    // Calcular período do mês
    const today = new Date()
    const firstDayThisMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    const firstDayLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1)

    // Buscar métricas do grupo
    const [
      totalAgentsResult,
      monthlyLeadsResult,
      totalLeadsResult,
      wonLeadsResult,
      newAgentsThisMonthResult,
      topAgentsData
    ] = await Promise.all([
      // Total de agentes
      Promise.resolve(agentIds.length),

      // Leads do mês (criados por agentes do grupo)
      supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', organizationId)
        .in('created_by', agentIds)
        .gte('created_at', firstDayThisMonth.toISOString()),

      // Total de leads do grupo
      supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', organizationId)
        .in('created_by', agentIds),

      // Leads WON do grupo
      supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', organizationId)
        .in('created_by', agentIds)
        .eq('status', 'WON'),

      // Novos agentes este mês
      supabase
        .from('memberships')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', organizationId)
        .in('user_id', agentIds)
        .eq('role', 'AGENT')
        .gte('created_at', firstDayThisMonth.toISOString()),

      // Top agents (buscar dados de cada agente)
      (async () => {
        // Buscar leads por agente
        const { data: leads } = await supabase
          .from('leads')
          .select('created_by, status')
          .eq('organization_id', organizationId)
          .in('created_by', agentIds)

        // Agrupar por agente
        const agentStats = new Map<string, { leads: number; conversions: number }>()
        
        agentIds.forEach(agentId => {
          agentStats.set(agentId, { leads: 0, conversions: 0 })
        })

        leads?.forEach(lead => {
          const stats = agentStats.get(lead.created_by) || { leads: 0, conversions: 0 }
          stats.leads++
          if (lead.status === 'WON') {
            stats.conversions++
          }
          agentStats.set(lead.created_by, stats)
        })

        // Buscar nomes dos agentes
        const { data: users } = await supabase
          .from('users')
          .select('id, full_name')
          .in('id', Array.from(agentStats.keys()))
          .eq('is_active', true)

        // Criar lista de top agents
        const agents = Array.from(agentStats.entries())
          .map(([userId, stats]) => {
            const user = users?.find(u => u.id === userId)
            const performance = stats.leads > 0 
              ? Math.round((stats.conversions / stats.leads) * 100)
              : 0

            return {
              id: userId,
              name: user?.full_name || 'Agente sem nome',
              leads: stats.leads,
              conversions: stats.conversions,
              performance,
              rank: 0 // Será calculado depois
            }
          })
          .filter(agent => agent.leads > 0)
          .sort((a, b) => b.performance - a.performance)
          .map((agent, index) => ({
            ...agent,
            rank: index + 1
          }))
          .slice(0, 10) // Top 10

        return agents
      })()
    ])

    // Calcular métricas
    const totalAgents = totalAgentsResult
    const monthlyLeads = monthlyLeadsResult.count || 0
    const totalLeads = totalLeadsResult.count || 0
    const wonLeads = wonLeadsResult.count || 0
    
    const conversionRate = totalLeads > 0
      ? Math.round((wonLeads / totalLeads) * 100 * 10) / 10
      : 0

    const groupPerformance = totalLeads > 0
      ? Math.round((wonLeads / totalLeads) * 100)
      : 0

    const newThisMonth = newAgentsThisMonthResult.count || 0

    // Top performer
    const topPerformer = topAgentsData.length > 0
      ? {
          name: topAgentsData[0].name,
          performance: topAgentsData[0].performance
        }
      : null

    const metrics: LeadershipMetrics = {
      totalAgents,
      monthlyLeads,
      conversionRate,
      groupPerformance,
      topPerformer,
      newThisMonth,
      topAgents: topAgentsData
    }

    return metrics
  } catch (error) {
    console.error('Error fetching leadership dashboard metrics:', error)
    // Retornar métricas zeradas em caso de erro
    return {
      totalAgents: 0,
      monthlyLeads: 0,
      conversionRate: 0,
      groupPerformance: 0,
      topPerformer: null,
      newThisMonth: 0,
      topAgents: []
    }
  }
}

