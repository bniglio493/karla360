/**
 * Serviço para buscar métricas reais do dashboard do Corretor
 * 
 * Este serviço substitui dados mockados por dados reais do Supabase,
 * seguindo a FASE 1.1 do Plano de Estabilização para Produção.
 * 
 * @module services/dashboard/get-real-metrics
 */

import { createClient } from '@/lib/supabase/client'
import type { SupabaseClient } from '@supabase/supabase-js'
import { cachedDashboardMetrics } from '@/lib/cache/dashboard-cache'

/**
 * Interface para as métricas do dashboard do Corretor
 */
export interface CorretorMetrics {
  totalLeads: number
  qualifiedLeads: number
  closedDeals: number
  revenue: number
  leadGrowth: number
  revenueGrowth: number
  unreadMessages: number
  goalProgress: number
}

/**
 * Opções para buscar métricas
 */
export interface GetMetricsOptions {
  organizationId?: string
  userId: string
  supabase?: SupabaseClient
}

/**
 * Busca a organização do usuário
 * Tenta primeiro primary_organization_id, depois memberships
 * Se não encontrar, cria organização padrão e membership automaticamente
 */
async function getUserOrganization(
  supabase: SupabaseClient,
  userId: string
): Promise<string | null> {
  try {
    // 1. Tenta buscar primary_organization_id primeiro
    const { data: userData } = await supabase
      .from('users')
      .select('primary_organization_id')
      .eq('id', userId)
      .maybeSingle()

    if (userData?.primary_organization_id) {
      return userData.primary_organization_id
    }

    // 2. Fallback: buscar via memberships
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', userId)
      .eq('is_active', true)
      .maybeSingle()

    if (membership?.organization_id) {
      return membership.organization_id
    }

    // 3. Se não encontrou, chamar API route para criar/setup organização (contorna RLS)
    // A API route vai:
    // - Verificar se há organização existente e vincular
    // - Criar nova organização se não houver nenhuma
    // - Criar membership automaticamente
    try {
      // Buscar email do usuário autenticado
      const { data: { user: authUser } } = await supabase.auth.getUser()
      const userEmail = authUser?.email || null
      
      const response = await fetch('/api/admin/setup-user-organization', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId,
          email: userEmail // Passar email para criar usuário se não existir
        })
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.organizationId) {
          return data.organizationId
        }
      }
    } catch (apiError) {
      // Falha silenciosa - não quebra o fluxo
    }

    return null
  } catch (error) {
    // Não logar erro para não poluir console
    return null
  }
}

/**
 * Cria membership para vincular usuário à organização
 */
async function createMembershipForUser(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string
): Promise<void> {
  try {
    // Verificar se já existe membership
    const { data: existing } = await supabase
      .from('memberships')
      .select('id')
      .eq('user_id', userId)
      .eq('organization_id', organizationId)
      .maybeSingle()

    if (existing) {
      return // Já existe, não precisa criar
    }

    // Criar membership
    await supabase
      .from('memberships')
      .insert({
        user_id: userId,
        organization_id: organizationId,
        role: 'OWNER',
        is_active: true,
        created_by: userId,
        updated_by: userId
      })

    // Atualizar primary_organization_id do usuário
    await supabase
      .from('users')
      .update({ primary_organization_id: organizationId })
      .eq('id', userId)
  } catch (error) {
    // Falha silenciosa - não quebra o fluxo
  }
}


/**
 * Calcula receita total a partir de propriedades vinculadas a leads WON
 */
async function calculateRevenue(
  supabase: SupabaseClient,
  organizationId: string
): Promise<number> {
  try {
    // Buscar leads WON com propriedades vinculadas
    const { data: wonLeads } = await supabase
      .from('leads')
      .select('id, property_id')
      .eq('organization_id', organizationId)
      .eq('status', 'WON')
      .not('property_id', 'is', null)

    if (!wonLeads || wonLeads.length === 0) {
      return 0
    }

    const propertyIds = wonLeads
      .map(lead => lead.property_id)
      .filter((id): id is string => id != null)

    if (propertyIds.length === 0) {
      return 0
    }

    // Buscar propriedades - suporta múltiplos formatos de campos (migrations diferentes)
    const { data: properties } = await supabase
      .from('properties')
      .select('id, sale_price, rent_price, price_sale, price_rent, business_type, purpose')
      .in('id', propertyIds)

    if (!properties || properties.length === 0) {
      return 0
    }

    // Calcular receita total
    return properties.reduce((sum, prop) => {
      const salePrice = prop.sale_price || prop.price_sale || 0
      const rentPrice = prop.rent_price || prop.price_rent || 0

      // Se tem business_type, usa sale_price/rent_price
      if (prop.business_type === 'SALE') return sum + Number(salePrice)
      if (prop.business_type === 'RENT') return sum + Number(rentPrice)
      if (prop.business_type === 'BOTH') return sum + Number(salePrice) + Number(rentPrice)

      // Se tem purpose, usa sale_price/rent_price
      if (prop.purpose === 'sale') return sum + Number(salePrice)
      if (prop.purpose === 'rent') return sum + Number(rentPrice)
      if (prop.purpose === 'both') return sum + Math.max(Number(salePrice), Number(rentPrice))

      // Fallback: soma ambos
      return sum + Number(salePrice) + Number(rentPrice)
    }, 0)
  } catch (error) {
    console.error('Error calculating revenue:', error)
    return 0
  }
}

/**
 * Calcula crescimento de leads comparando mês atual com mês anterior
 */
async function calculateLeadGrowth(
  supabase: SupabaseClient,
  organizationId: string
): Promise<number> {
  try {
    const today = new Date()
    const firstDayThisMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    const firstDayLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1)
    const lastDayLastMonth = new Date(today.getFullYear(), today.getMonth(), 0)

    // Leads do mês atual
    const { count: leadsThisMonth } = await supabase
      .from('leads')
      .select('*', { count: 'exact', head: true })
      .eq('organization_id', organizationId)
      .gte('created_at', firstDayThisMonth.toISOString())

    // Leads do mês anterior
    const { count: leadsLastMonth } = await supabase
      .from('leads')
      .select('*', { count: 'exact', head: true })
      .eq('organization_id', organizationId)
      .gte('created_at', firstDayLastMonth.toISOString())
      .lte('created_at', lastDayLastMonth.toISOString())

    if (!leadsLastMonth || leadsLastMonth === 0) {
      return leadsThisMonth && leadsThisMonth > 0 ? 100 : 0
    }

    return Math.round(((leadsThisMonth || 0) - leadsLastMonth) / leadsLastMonth * 100 * 10) / 10
  } catch (error) {
    console.error('Error calculating lead growth:', error)
    return 0
  }
}

/**
 * Busca progresso da meta mensal do usuário
 */
async function getGoalProgress(
  supabase: SupabaseClient,
  userId: string
): Promise<number> {
  try {
    const today = new Date()

    // Verificar se a tabela existe antes de consultar
    const { data: goals, error: goalsError } = await supabase
      .from('user_goals')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .eq('period_type', 'MONTHLY')
      .gte('end_date', today.toISOString().split('T')[0])
      .order('created_at', { ascending: false })
      .limit(1)
    
    // Se a tabela não existe (404) ou outros erros, retornar 0 silenciosamente
    if (goalsError) {
      // Verificar se é erro de tabela não encontrada (404 ou PGRST116)
      const errorMessage = goalsError.message || String(goalsError) || ''
      const isTableNotFound = 
        goalsError.code === 'PGRST116' ||
        errorMessage.includes('does not exist') ||
        errorMessage.includes('404') ||
        errorMessage.includes('relation') ||
        errorMessage.includes('not found')
      
      // Retornar 0 silenciosamente se tabela não existe
      if (isTableNotFound) {
        return 0
      }
      
      // Para outros erros, também retornar 0 (sem log para não poluir console)
      return 0
    }

    if (!goals || goals.length === 0) {
      return 0
    }

    const goal = goals[0]
    if (!goal.target_value || goal.target_value === 0) {
      return 0
    }

    return Math.round((goal.current_value / goal.target_value) * 100)
  } catch (error) {
    // Tabela pode não existir - tratar silenciosamente sem logs
    // Retornar 0 para não quebrar o dashboard
    return 0
  }
}

/**
 * Busca métricas reais do dashboard do Corretor
 * 
 * @param options - Opções para buscar métricas (organizationId opcional, userId obrigatório)
 * @returns Promise com as métricas do dashboard
 * 
 * @example
 * ```typescript
 * const metrics = await getCorretorDashboardMetrics({
 *   userId: user.id
 * })
 * ```
 */
export async function getCorretorDashboardMetrics(
  options: GetMetricsOptions
): Promise<CorretorMetrics> {
  const supabase = options.supabase || createClient()

  try {
    // 1. Buscar organização do usuário (se não fornecida)
    let organizationId = options.organizationId
    if (!organizationId) {
      organizationId = await getUserOrganization(supabase, options.userId)
    }

    if (!organizationId) {
      // Retornar métricas zeradas silenciosamente se não conseguir criar organização
      return {
        totalLeads: 0,
        qualifiedLeads: 0,
        closedDeals: 0,
        revenue: 0,
        leadGrowth: 0,
        revenueGrowth: 0,
        unreadMessages: 0,
        goalProgress: 0
      }
    }

    // 2. Buscar métricas (com cache para melhor performance)
    const cacheKey = `metrics:${organizationId}:${options.userId}`
    
    const metrics = await cachedDashboardMetrics<CorretorMetrics>(
      cacheKey,
      async () => {
        // Executar queries em paralelo para melhor performance
        // Agora otimizadas com índices criados
        const [
          totalLeadsResult,
          qualifiedLeadsResult,
          closedDealsResult,
          unreadMessagesResult
        ] = await Promise.all([
      // Total de Leads (agora usa idx_leads_organization_status)
      supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', organizationId),

      // Leads Qualificados (score >= 70) - usa idx_leads_organization_score
      supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', organizationId)
        .gte('score', 70),

      // Deals Fechados (status = WON) - usa idx_leads_org_status_stage
      supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', organizationId)
        .eq('status', 'WON'),

      // Mensagens Não Lidas - usa idx_messages_org_channel_status
      supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', organizationId)
        .eq('direction', 'INBOUND')
        .eq('status', 'DELIVERED')
    ])
    
        const totalLeads = totalLeadsResult.count || 0
        const qualifiedLeads = qualifiedLeadsResult.count || 0
        const closedDeals = closedDealsResult.count || 0
        const unreadMessages = unreadMessagesResult.count || 0

        // 3. Calcular métricas mais complexas
        const [revenue, leadGrowth, goalProgress] = await Promise.all([
          calculateRevenue(supabase, organizationId),
          calculateLeadGrowth(supabase, organizationId),
          getGoalProgress(supabase, options.userId)
        ])

        // 4. Montar resultado
        return {
          totalLeads,
          qualifiedLeads,
          closedDeals,
          revenue,
          leadGrowth,
          revenueGrowth: 0, // TODO: Implementar quando houver histórico de receita mensal
          unreadMessages,
          goalProgress
        }
      },
      3 * 60 * 1000 // Cache por 3 minutos
    )

    return metrics
  } catch (error) {
    console.error('Error fetching corretor dashboard metrics:', error)
    // Retornar métricas zeradas em caso de erro para não quebrar a UI
    return {
      totalLeads: 0,
      qualifiedLeads: 0,
      closedDeals: 0,
      revenue: 0,
      leadGrowth: 0,
      revenueGrowth: 0,
      unreadMessages: 0,
      goalProgress: 0
    }
  }
}

