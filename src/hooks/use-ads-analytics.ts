/**
 * Hook: useAdsAnalytics
 * Analytics de campanhas de ADS com métricas de performance
 */

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

// ============================================================================
// TYPES
// ============================================================================

export interface CampaignAnalytics {
  id: string
  name: string
  platform: string
  status: string
  
  // Métricas da campanha
  impressions: number
  clicks: number
  ctr: number // Click-Through Rate
  
  // Métricas de leads
  leads_count: number
  qualified_leads_count: number
  qualification_rate: number
  
  // Métricas financeiras
  spend: number
  budget: number
  cost_per_lead: number
  cost_per_qualified_lead: number
  
  // ROI
  estimated_revenue: number
  roi: number
  
  // Datas
  start_date: string
  end_date: string
}

export interface AdsAnalyticsSummary {
  total_spend: number
  total_leads: number
  total_qualified_leads: number
  average_cpl: number
  average_cpl_qualified: number
  average_roi: number
  best_performing_channel: string
  total_campaigns: number
}

// ============================================================================
// HOOK
// ============================================================================

export function useAdsAnalytics(organizationId?: string) {
  const [campaigns, setCampaigns] = useState<CampaignAnalytics[]>([])
  const [summary, setSummary] = useState<AdsAnalyticsSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAnalytics()
  }, [organizationId])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      setError(null)

      // Dados mock para demonstração (em produção viria do banco)
      const campaignsData = [
        {
          id: '1',
          name: 'Campanha Facebook - Imóveis Premium',
          platform: 'Facebook',
          status: 'active',
          impressions: 125000,
          clicks: 3200,
          leads_count: 45,
          qualified_leads_count: 12,
          spend: 8500,
          budget: 15000,
          start_date: '2024-01-01',
          end_date: '2024-01-31'
        },
        {
          id: '2',
          name: 'Google Ads - Apartamentos Centro',
          platform: 'Google',
          status: 'active',
          impressions: 89000,
          clicks: 2100,
          leads_count: 28,
          qualified_leads_count: 8,
          spend: 4200,
          budget: 8000,
          start_date: '2024-01-05',
          end_date: '2024-01-31'
        },
        {
          id: '3',
          name: 'Instagram - Casas de Luxo',
          platform: 'Instagram',
          status: 'paused',
          impressions: 67000,
          clicks: 1800,
          leads_count: 22,
          qualified_leads_count: 6,
          spend: 3200,
          budget: 6000,
          start_date: '2024-01-10',
          end_date: '2024-01-31'
        }
      ]

      // Simular delay de carregamento
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Calcular métricas
      const analyticsData: CampaignAnalytics[] = (campaignsData || []).map(campaign => {
        const ctr = campaign.impressions > 0 
          ? (campaign.clicks / campaign.impressions) * 100 
          : 0
        
        const qualification_rate = campaign.leads_count > 0
          ? (campaign.qualified_leads_count / campaign.leads_count) * 100
          : 0
        
        const cpl = campaign.leads_count > 0
          ? campaign.spend / campaign.leads_count
          : 0
        
        const cpl_qualified = campaign.qualified_leads_count > 0
          ? campaign.spend / campaign.qualified_leads_count
          : 0
        
        // Estimativa de receita (R$ 5.000 por lead qualificado em média)
        const estimated_revenue = campaign.qualified_leads_count * 5000
        
        const roi = campaign.spend > 0
          ? (estimated_revenue - campaign.spend) / campaign.spend
          : 0

        return {
          id: campaign.id,
          name: campaign.name,
          platform: campaign.platform,
          status: campaign.status,
          impressions: campaign.impressions || 0,
          clicks: campaign.clicks || 0,
          ctr: Math.round(ctr * 100) / 100,
          leads_count: campaign.leads_count || 0,
          qualified_leads_count: campaign.qualified_leads_count || 0,
          qualification_rate: Math.round(qualification_rate * 10) / 10,
          spend: campaign.spend || 0,
          budget: campaign.budget || 0,
          cost_per_lead: Math.round(cpl * 100) / 100,
          cost_per_qualified_lead: Math.round(cpl_qualified * 100) / 100,
          estimated_revenue,
          roi: Math.round(roi * 10) / 10,
          start_date: campaign.start_date,
          end_date: campaign.end_date
        }
      })

      setCampaigns(analyticsData)

      // Calcular resumo
      const totalSpend = analyticsData.reduce((sum, c) => sum + c.spend, 0)
      const totalLeads = analyticsData.reduce((sum, c) => sum + c.leads_count, 0)
      const totalQualified = analyticsData.reduce((sum, c) => sum + c.qualified_leads_count, 0)
      const avgCpl = totalLeads > 0 ? totalSpend / totalLeads : 0
      const avgCplQualified = totalQualified > 0 ? totalSpend / totalQualified : 0
      const totalRevenue = totalQualified * 5000
      const avgRoi = totalSpend > 0 ? (totalRevenue - totalSpend) / totalSpend : 0

      // Melhor canal
      const channelPerformance = analyticsData.reduce((acc, c) => {
        if (!acc[c.platform]) {
          acc[c.platform] = { leads: 0, qualified: 0, spend: 0 }
        }
        acc[c.platform].leads += c.leads_count
        acc[c.platform].qualified += c.qualified_leads_count
        acc[c.platform].spend += c.spend
        return acc
      }, {} as Record<string, any>)

      const bestChannel = Object.entries(channelPerformance).reduce((best, [channel, stats]) => {
        const roi = stats.spend > 0 ? ((stats.qualified * 5000) - stats.spend) / stats.spend : 0
        const bestRoi = best.roi || 0
        return roi > bestRoi ? { channel, roi } : best
      }, { channel: 'N/A', roi: 0 })

      setSummary({
        total_spend: totalSpend,
        total_leads: totalLeads,
        total_qualified_leads: totalQualified,
        average_cpl: Math.round(avgCpl * 100) / 100,
        average_cpl_qualified: Math.round(avgCplQualified * 100) / 100,
        average_roi: Math.round(avgRoi * 10) / 10,
        best_performing_channel: bestChannel.channel,
        total_campaigns: analyticsData.length
      })

    } catch (err: any) {
      console.error('Error fetching ads analytics:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const refreshAnalytics = () => {
    fetchAnalytics()
  }

  return {
    campaigns,
    summary,
    loading,
    error,
    refreshAnalytics
  }
}

// ============================================================================
// HOOK: AI Costs Analytics
// ============================================================================

export interface AICostsAnalytics {
  today: {
    total_cost: number
    total_requests: number
    average_cost: number
    by_operation: Record<string, { cost: number; requests: number }>
  }
  month: {
    total_cost: number
    total_requests: number
    average_cost: number
    by_operation: Record<string, { cost: number; requests: number }>
    by_day: Array<{ date: string; cost: number; requests: number }>
  }
  limits: {
    daily_limit: number
    monthly_limit: number
    daily_used_percent: number
    monthly_used_percent: number
  }
}

export function useAICostsAnalytics(organizationId?: string) {
  const [analytics, setAnalytics] = useState<AICostsAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchCostsAnalytics()
  }, [organizationId])

  const fetchCostsAnalytics = async () => {
    try {
      setLoading(true)
      setError(null)

      // Dados mock para demonstração (em produção viria do banco)
      const todayData = [
        { operation_type: 'chat_completion', cost: '2.50', date: new Date().toISOString().split('T')[0] },
        { operation_type: 'lead_analysis', cost: '1.20', date: new Date().toISOString().split('T')[0] },
        { operation_type: 'property_recommendation', cost: '3.80', date: new Date().toISOString().split('T')[0] },
        { operation_type: 'chat_completion', cost: '1.90', date: new Date().toISOString().split('T')[0] }
      ]

      const monthData = [
        { operation_type: 'chat_completion', cost: '45.20', date: '2024-01-15' },
        { operation_type: 'lead_analysis', cost: '28.50', date: '2024-01-16' },
        { operation_type: 'property_recommendation', cost: '67.80', date: '2024-01-17' },
        { operation_type: 'chat_completion', cost: '32.10', date: '2024-01-18' },
        { operation_type: 'lead_analysis', cost: '19.40', date: '2024-01-19' },
        { operation_type: 'property_recommendation', cost: '41.30', date: '2024-01-20' },
        { operation_type: 'chat_completion', cost: '38.90', date: '2024-01-21' },
        { operation_type: 'lead_analysis', cost: '25.60', date: '2024-01-22' },
        { operation_type: 'property_recommendation', cost: '52.70', date: '2024-01-23' },
        { operation_type: 'chat_completion', cost: '29.80', date: '2024-01-24' }
      ]

      // Simular delay de carregamento
      await new Promise(resolve => setTimeout(resolve, 800))

      // Processar dados de hoje
      const todayByOperation = (todayData || []).reduce((acc, item) => {
        if (!acc[item.operation_type]) {
          acc[item.operation_type] = { cost: 0, requests: 0 }
        }
        acc[item.operation_type].cost += parseFloat(item.cost)
        acc[item.operation_type].requests += 1
        return acc
      }, {} as Record<string, any>)

      const todayTotal = todayData?.reduce((sum, item) => sum + parseFloat(item.cost as any), 0) || 0
      const todayRequests = todayData?.length || 0

      // Processar dados do mês
      const monthByOperation = (monthData || []).reduce((acc, item) => {
        if (!acc[item.operation_type]) {
          acc[item.operation_type] = { cost: 0, requests: 0 }
        }
        acc[item.operation_type].cost += parseFloat(item.cost)
        acc[item.operation_type].requests += 1
        return acc
      }, {} as Record<string, any>)

      const monthTotal = monthData?.reduce((sum, item) => sum + parseFloat(item.cost as any), 0) || 0
      const monthRequests = monthData?.length || 0

      // Por dia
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
      const dailyLimit = parseFloat(process.env.NEXT_PUBLIC_AI_DAILY_LIMIT || '10')
      const monthlyLimit = parseFloat(process.env.NEXT_PUBLIC_AI_MONTHLY_LIMIT || '200')

      setAnalytics({
        today: {
          total_cost: todayTotal,
          total_requests: todayRequests,
          average_cost: todayRequests > 0 ? todayTotal / todayRequests : 0,
          by_operation: todayByOperation
        },
        month: {
          total_cost: monthTotal,
          total_requests: monthRequests,
          average_cost: monthRequests > 0 ? monthTotal / monthRequests : 0,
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

    } catch (err: any) {
      console.error('Error fetching AI costs analytics:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const refreshAnalytics = () => {
    fetchCostsAnalytics()
  }

  return {
    analytics,
    loading,
    error,
    refreshAnalytics
  }
}

