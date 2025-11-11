'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { AnalyticsInsightsAI, AnalyticsData as AIAnalyticsData, Insight, Forecast } from '@/lib/ai/analytics-insights'
import type { CorretorAnalyticsData } from '@/types/analytics'

export interface AnalyticsInsightsReturn {
  insights: Insight[]
  forecasts: Forecast[]
  loading: boolean
  error: string | null
  refreshInsights: () => Promise<void>
  getInsightsByCategory: (category: string) => Insight[]
  getInsightsByType: (type: string) => Insight[]
  getHighImpactInsights: () => Insight[]
}

const defaultAIAnalyticsData: AIAnalyticsData = {
  leads: {
    total: 0,
    new: 0,
    qualified: 0,
    won: 0,
    lost: 0,
    conversionRate: 0
  },
  revenue: {
    total: 0,
    monthly: 0,
    averageDealSize: 0,
    growth: 0
  },
  performance: {
    responseTime: 0,
    followUpRate: 0,
    closeRate: 0,
    customerSatisfaction: 0
  },
  channels: [],
  trends: []
}

export function useAnalyticsInsights(analyticsSource?: CorretorAnalyticsData | null): AnalyticsInsightsReturn {
  const [insights, setInsights] = useState<Insight[]>([])
  const [forecasts, setForecasts] = useState<Forecast[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const insightsAI = useMemo(() => new AnalyticsInsightsAI(), [])

  const convertCorretorAnalyticsToAIData = useCallback((corretorData?: CorretorAnalyticsData | null): AIAnalyticsData => {
    if (!corretorData) {
      return defaultAIAnalyticsData
    }

    const totalLeads = corretorData.funnel?.[0]?.count ?? 0
    const qualifiedLeads = corretorData.funnel?.find(stage => stage.stage.toLowerCase() === 'qualificados')?.count ?? 0
    const wonLeads = corretorData.funnel?.find(stage => stage.stage.toLowerCase() === 'fechados')?.count ?? 0
    const lostLeads = Math.max(totalLeads - wonLeads, 0)
    const conversionRate = totalLeads > 0 ? Number(((wonLeads / totalLeads) * 100).toFixed(1)) : 0

    const monthlyStats = Array.isArray(corretorData.monthlyStats) ? corretorData.monthlyStats : []
    const revenueTotal = monthlyStats.reduce((sum, month) => sum + (month?.revenue ?? 0), 0)
    const latestMonth = monthlyStats[monthlyStats.length - 1]
    const previousMonth = monthlyStats[monthlyStats.length - 2]
    const revenueGrowth = latestMonth && previousMonth && previousMonth.revenue > 0
      ? Number((((latestMonth.revenue - previousMonth.revenue) / previousMonth.revenue) * 100).toFixed(1))
      : 0

    return {
      leads: {
        total: totalLeads,
        new: totalLeads, // Sem distinção no momento
        qualified: qualifiedLeads,
        won: wonLeads,
        lost: lostLeads,
        conversionRate
      },
      revenue: {
        total: revenueTotal,
        monthly: latestMonth?.revenue ?? revenueTotal,
        averageDealSize: wonLeads > 0 ? Number((revenueTotal / wonLeads).toFixed(2)) : 0,
        growth: revenueGrowth
      },
      performance: {
        responseTime: Math.max(1, Number((corretorData.realTimeMetrics?.pendingTasks ?? 0) * 0.5 + 2)),
        followUpRate: Math.min(95, 60 + (qualifiedLeads > 0 ? Math.round((wonLeads / qualifiedLeads) * 40) : 0)),
        closeRate: conversionRate,
        customerSatisfaction: 4.2
      },
      channels: (corretorData.channels ?? []).map(channel => {
        const leads = channel.leads ?? 0
        const won = channel.won ?? 0
        const conversion = channel.conversionRate ?? (leads > 0 ? Number(((won / leads) * 100).toFixed(1)) : 0)
        return {
          name: channel.name,
          leads,
          qualified: channel.qualified ?? 0,
          won,
          revenue: channel.revenue ?? 0,
          conversionRate: conversion
        }
      }),
      trends: monthlyStats.map(month => ({
        period: month.month,
        leads: month.leads ?? 0,
        revenue: month.revenue ?? 0,
        conversionRate: month.leads > 0 ? Number(((month.deals ?? 0) / month.leads * 100).toFixed(1)) : 0
      }))
    }
  }, [])

  const refreshInsights = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const analyticsData = convertCorretorAnalyticsToAIData(analyticsSource)

      const generatedInsights = await insightsAI.generateInsights(analyticsData)
      setInsights(generatedInsights)

      const generatedForecasts = await insightsAI.generateForecasts(analyticsData)
      setForecasts(generatedForecasts)
    } catch (err) {
      console.error('Erro ao gerar insights:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }, [analyticsSource, convertCorretorAnalyticsToAIData, insightsAI])

  useEffect(() => {
    refreshInsights()
  }, [refreshInsights])

  const getInsightsByCategory = useCallback((category: string): Insight[] => {
    return insights.filter(insight => insight.category === category)
  }, [insights])

  const getInsightsByType = useCallback((type: string): Insight[] => {
    return insights.filter(insight => insight.type === type)
  }, [insights])

  const getHighImpactInsights = useCallback((): Insight[] => {
    return insights.filter(insight => insight.impact === 'high')
  }, [insights])

  return {
    insights,
    forecasts,
    loading,
    error,
    refreshInsights,
    getInsightsByCategory,
    getInsightsByType,
    getHighImpactInsights
  }
}
