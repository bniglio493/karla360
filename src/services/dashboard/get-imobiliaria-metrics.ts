/**
 * Serviço para buscar métricas reais do dashboard Imobiliária
 * 
 * Este serviço substitui dados mockados por dados reais do Supabase,
 * seguindo a FASE 1.1 do Plano de Estabilização para Produção.
 * 
 * @module services/dashboard/get-imobiliaria-metrics
 */

import { createClient } from '@/lib/supabase/client'
import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Interface para as métricas do dashboard Imobiliária
 */
export interface ImobiliariaMetrics {
  totalGroups: number
  totalAgents: number
  totalDeals: number
  revenue: number
  totalReports: number
  totalDownloads: number
  averagePerformance: number
  performanceGrowth: number
}

/**
 * Opções para buscar métricas imobiliária
 */
export interface GetImobiliariaMetricsOptions {
  userId: string
  organizationId?: string
  supabase?: SupabaseClient
}

/**
 * Busca organização da imobiliária
 */
async function getImobiliariaOrganization(
  supabase: SupabaseClient,
  userId: string
): Promise<string | null> {
  try {
    // Buscar primary_organization_id primeiro
    const { data: userData } = await supabase
      .from('users')
      .select('primary_organization_id')
      .eq('id', userId)
      .maybeSingle()

    if (userData?.primary_organization_id) {
      return userData.primary_organization_id
    }

    // Fallback: buscar via memberships
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', userId)
      .eq('is_active', true)
      .maybeSingle()

    return membership?.organization_id || null
  } catch (error) {
    console.error('Error fetching imobiliaria organization:', error)
    return null
  }
}

/**
 * Busca métricas reais do dashboard Imobiliária
 * 
 * @param options - Opções para buscar métricas (userId obrigatório)
 * @returns Promise com as métricas do dashboard imobiliária
 */
export async function getImobiliariaDashboardMetrics(
  options: GetImobiliariaMetricsOptions
): Promise<ImobiliariaMetrics> {
  const supabase = options.supabase || createClient()

  try {
    // Buscar organização
    let organizationId = options.organizationId
    if (!organizationId) {
      organizationId = await getImobiliariaOrganization(supabase, options.userId)
    }

    if (!organizationId) {
      console.warn('User has no organization')
      return {
        totalGroups: 0,
        totalAgents: 0,
        totalDeals: 0,
        revenue: 0,
        totalReports: 0,
        totalDownloads: 0,
        averagePerformance: 0,
        performanceGrowth: 0
      }
    }

    // Executar queries em paralelo
    const [
      groupsResult,
      agentsResult,
      dealsResult,
      revenueResult,
      performanceResult
    ] = await Promise.all([
      // Total de grupos (leadership_groups)
      supabase
        .from('leadership_groups')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', organizationId)
        .eq('is_active', true),

      // Total de agentes (memberships com role AGENT)
      supabase
        .from('memberships')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', organizationId)
        .eq('role', 'AGENT')
        .eq('is_active', true),

      // Total de deals (leads WON)
      supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', organizationId)
        .eq('status', 'WON'),

      // Receita (de propriedades vinculadas a leads WON)
      (async () => {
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

        const { data: properties } = await supabase
          .from('properties')
          .select('id, sale_price, rent_price, price_sale, price_rent, business_type, purpose')
          .in('id', propertyIds)

        if (!properties || properties.length === 0) {
          return 0
        }

        return properties.reduce((sum, prop) => {
          const salePrice = prop.sale_price || prop.price_sale || 0
          const rentPrice = prop.rent_price || prop.price_rent || 0

          if (prop.business_type === 'SALE') return sum + Number(salePrice)
          if (prop.business_type === 'RENT') return sum + Number(rentPrice)
          if (prop.business_type === 'BOTH') return sum + Number(salePrice) + Number(rentPrice)

          if (prop.purpose === 'sale') return sum + Number(salePrice)
          if (prop.purpose === 'rent') return sum + Number(rentPrice)
          if (prop.purpose === 'both') return sum + Math.max(Number(salePrice), Number(rentPrice))

          return sum + Number(salePrice) + Number(rentPrice)
        }, 0)
      })(),

      // Performance média (leads WON / total leads)
      (async () => {
        const { count: totalLeads } = await supabase
          .from('leads')
          .select('*', { count: 'exact', head: true })
          .eq('organization_id', organizationId)

        const { count: wonLeads } = await supabase
          .from('leads')
          .select('*', { count: 'exact', head: true })
          .eq('organization_id', organizationId)
          .eq('status', 'WON')

        if (!totalLeads || totalLeads === 0) {
          return { average: 0, growth: 0 }
        }

        const average = Math.round(((wonLeads || 0) / totalLeads) * 100)

        // Crescimento - comparar mês atual vs anterior
        const today = new Date()
        const firstDayThisMonth = new Date(today.getFullYear(), today.getMonth(), 1)
        const firstDayLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1)
        const lastDayLastMonth = new Date(today.getFullYear(), today.getMonth(), 0)

        const { count: wonThisMonth } = await supabase
          .from('leads')
          .select('*', { count: 'exact', head: true })
          .eq('organization_id', organizationId)
          .eq('status', 'WON')
          .gte('updated_at', firstDayThisMonth.toISOString())

        const { count: totalThisMonth } = await supabase
          .from('leads')
          .select('*', { count: 'exact', head: true })
          .eq('organization_id', organizationId)
          .gte('created_at', firstDayThisMonth.toISOString())

        const { count: wonLastMonth } = await supabase
          .from('leads')
          .select('*', { count: 'exact', head: true })
          .eq('organization_id', organizationId)
          .eq('status', 'WON')
          .gte('updated_at', firstDayLastMonth.toISOString())
          .lte('updated_at', lastDayLastMonth.toISOString())

        const { count: totalLastMonth } = await supabase
          .from('leads')
          .select('*', { count: 'exact', head: true })
          .eq('organization_id', organizationId)
          .gte('created_at', firstDayLastMonth.toISOString())
          .lte('created_at', lastDayLastMonth.toISOString())

        const perfThisMonth = totalThisMonth && totalThisMonth > 0
          ? ((wonThisMonth || 0) / totalThisMonth) * 100
          : 0

        const perfLastMonth = totalLastMonth && totalLastMonth > 0
          ? ((wonLastMonth || 0) / totalLastMonth) * 100
          : 0

        const growth = perfLastMonth > 0
          ? Math.round((perfThisMonth - perfLastMonth) * 10) / 10
          : perfThisMonth > 0 ? 100 : 0

        return { average, growth }
      })()
    ])

    // Relatórios - por enquanto 0 (tabela não existe ainda)
    // TODO: Implementar quando houver tabela de reports
    const totalReports = 0
    const totalDownloads = 0

    const metrics: ImobiliariaMetrics = {
      totalGroups: groupsResult.count || 0,
      totalAgents: agentsResult.count || 0,
      totalDeals: dealsResult.count || 0,
      revenue: revenueResult,
      totalReports,
      totalDownloads,
      averagePerformance: performanceResult.average,
      performanceGrowth: performanceResult.growth
    }

    return metrics
  } catch (error) {
    console.error('Error fetching imobiliaria dashboard metrics:', error)
    return {
      totalGroups: 0,
      totalAgents: 0,
      totalDeals: 0,
      revenue: 0,
      totalReports: 0,
      totalDownloads: 0,
      averagePerformance: 0,
      performanceGrowth: 0
    }
  }
}

