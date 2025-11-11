/**
 * AI Analytics Insights Engine
 * Gera insights automáticos e previsões baseadas em dados de analytics
 */

export interface AnalyticsData {
  leads: {
    total: number
    new: number
    qualified: number
    won: number
    lost: number
    conversionRate: number
  }
  revenue: {
    total: number
    monthly: number
    averageDealSize: number
    growth: number
  }
  performance: {
    responseTime: number
    followUpRate: number
    closeRate: number
    customerSatisfaction: number
  }
  channels: Array<{
    name: string
    leads: number
    qualified: number
    won: number
    revenue: number
    conversionRate: number
  }>
  trends: Array<{
    period: string
    leads: number
    revenue: number
    conversionRate: number
  }>
}

export interface Insight {
  id: string
  type: 'opportunity' | 'warning' | 'success' | 'recommendation'
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
  confidence: number
  actionable: boolean
  category: string
  metrics: {
    current: number
    target: number
    improvement: number
  }
  recommendations: string[]
  timeframe: string
}

export interface Forecast {
  metric: string
  current: number
  predicted: {
    nextMonth: number
    nextQuarter: number
    nextYear: number
  }
  confidence: number
  factors: string[]
  recommendations: string[]
}

export class AnalyticsInsightsAI {
  private insightTemplates = {
    opportunity: {
      high_conversion: {
        title: "Alta Taxa de Conversão Detectada",
        description: "Sua taxa de conversão está {current}% acima da média do mercado ({market}%)",
        recommendations: [
          "Documente as estratégias que estão funcionando",
          "Replique essas práticas em outros canais",
          "Considere aumentar o investimento neste canal"
        ]
      },
      revenue_growth: {
        title: "Crescimento de Receita Acelerado",
        description: "Receita cresceu {growth}% no último período, superando a meta de {target}%",
        recommendations: [
          "Mantenha o momentum atual",
          "Identifique os fatores de sucesso",
          "Planeje expansão baseada nos resultados"
        ]
      },
      channel_performance: {
        title: "Canal de Alto Desempenho",
        description: "{channel} está gerando {revenue}% da receita total com apenas {leads}% dos leads",
        recommendations: [
          "Aumente o investimento neste canal",
          "Otimize ainda mais a conversão",
          "Replique a estratégia em canais similares"
        ]
      }
    },
    warning: {
      low_conversion: {
        title: "Taxa de Conversão Abaixo do Esperado",
        description: "Taxa de conversão de {current}% está {gap}% abaixo da meta de {target}%",
        recommendations: [
          "Analise o funil de vendas em detalhes",
          "Identifique gargalos no processo",
          "Implemente melhorias na qualificação de leads"
        ]
      },
      declining_revenue: {
        title: "Declínio na Receita",
        description: "Receita caiu {decline}% comparado ao período anterior",
        recommendations: [
          "Investigue as causas do declínio",
          "Revise estratégias de precificação",
          "Foque na retenção de clientes existentes"
        ]
      },
      slow_response: {
        title: "Tempo de Resposta Elevado",
        description: "Tempo médio de resposta de {time}min está acima do ideal de {ideal}min",
        recommendations: [
          "Implemente automação de respostas",
          "Treine a equipe em resposta rápida",
          "Use templates de resposta pré-definidos"
        ]
      }
    },
    success: {
      goal_achievement: {
        title: "Meta Atingida com Sucesso",
        description: "Parabéns! Você atingiu {metric} de {value}, superando a meta de {target}",
        recommendations: [
          "Mantenha as práticas que levaram ao sucesso",
          "Estabeleça novas metas desafiadoras",
          "Compartilhe as melhores práticas com a equipe"
        ]
      },
      efficiency_improvement: {
        title: "Melhoria na Eficiência",
        description: "Eficiência melhorou {improvement}% no último período",
        recommendations: [
          "Documente os processos otimizados",
          "Padronize as melhores práticas",
          "Continue monitorando a performance"
        ]
      }
    },
    recommendation: {
      optimization: {
        title: "Oportunidade de Otimização",
        description: "Identificamos {opportunity} que pode gerar {potential}% de melhoria",
        recommendations: [
          "Implemente as sugestões propostas",
          "Monitore o impacto das mudanças",
          "Ajuste conforme necessário"
        ]
      },
      expansion: {
        title: "Oportunidade de Expansão",
        description: "Baseado nos dados, recomendamos {action} para aumentar {metric}",
        recommendations: [
          "Desenvolva um plano de implementação",
          "Aloque recursos adequados",
          "Defina métricas de acompanhamento"
        ]
      }
    }
  }

  /**
   * Gera insights automáticos baseados nos dados de analytics
   */
  async generateInsights(data: AnalyticsData): Promise<Insight[]> {
    const insights: Insight[] = []

    // 1. Análise de Conversão
    const conversionInsight = this.analyzeConversion(data)
    if (conversionInsight) insights.push(conversionInsight)

    // 2. Análise de Receita
    const revenueInsight = this.analyzeRevenue(data)
    if (revenueInsight) insights.push(revenueInsight)

    // 3. Análise de Canais
    const channelInsights = this.analyzeChannels(data)
    insights.push(...channelInsights)

    // 4. Análise de Performance
    const performanceInsight = this.analyzePerformance(data)
    if (performanceInsight) insights.push(performanceInsight)

    // 5. Análise de Tendências
    const trendInsights = this.analyzeTrends(data)
    insights.push(...trendInsights)

    // Ordenar por impacto e confiança
    return insights.sort((a, b) => {
      const impactOrder = { high: 3, medium: 2, low: 1 }
      const impactDiff = impactOrder[b.impact] - impactOrder[a.impact]
      if (impactDiff !== 0) return impactDiff
      return b.confidence - a.confidence
    })
  }

  /**
   * Gera previsões baseadas em dados históricos
   */
  async generateForecasts(data: AnalyticsData): Promise<Forecast[]> {
    const forecasts: Forecast[] = []

    // Previsão de Leads
    const leadsForecast = this.forecastLeads(data)
    if (leadsForecast) forecasts.push(leadsForecast)

    // Previsão de Receita
    const revenueForecast = this.forecastRevenue(data)
    if (revenueForecast) forecasts.push(revenueForecast)

    // Previsão de Conversão
    const conversionForecast = this.forecastConversion(data)
    if (conversionForecast) forecasts.push(conversionForecast)

    return forecasts
  }

  private analyzeConversion(data: AnalyticsData): Insight | null {
    const { leads } = data
    const marketAverage = 15 // Média do mercado
    const target = 25 // Meta da empresa
    
    if (leads.conversionRate > target) {
      return {
        id: 'high_conversion',
        type: 'success',
        title: 'Taxa de Conversão Excepcional',
        description: `Sua taxa de conversão de ${leads.conversionRate.toFixed(1)}% está ${(leads.conversionRate - marketAverage).toFixed(1)}% acima da média do mercado`,
        impact: 'high',
        confidence: 95,
        actionable: true,
        category: 'conversion',
        metrics: {
          current: leads.conversionRate,
          target: target,
          improvement: leads.conversionRate - target
        },
        recommendations: [
          'Documente as estratégias que estão funcionando',
          'Replique essas práticas em outros canais',
          'Considere aumentar o investimento em marketing'
        ],
        timeframe: 'Imediato'
      }
    }

    if (leads.conversionRate < marketAverage) {
      return {
        id: 'low_conversion',
        type: 'warning',
        title: 'Taxa de Conversão Abaixo da Média',
        description: `Taxa de conversão de ${leads.conversionRate.toFixed(1)}% está ${(marketAverage - leads.conversionRate).toFixed(1)}% abaixo da média do mercado`,
        impact: 'high',
        confidence: 90,
        actionable: true,
        category: 'conversion',
        metrics: {
          current: leads.conversionRate,
          target: marketAverage,
          improvement: marketAverage - leads.conversionRate
        },
        recommendations: [
          'Analise o funil de vendas em detalhes',
          'Identifique gargalos no processo',
          'Implemente melhorias na qualificação de leads',
          'Treine a equipe em técnicas de conversão'
        ],
        timeframe: '30 dias'
      }
    }

    return null
  }

  private analyzeRevenue(data: AnalyticsData): Insight | null {
    const { revenue } = data
    const targetGrowth = 10 // Meta de crescimento mensal
    
    if (revenue.growth > targetGrowth) {
      return {
        id: 'revenue_growth',
        type: 'success',
        title: 'Crescimento de Receita Acelerado',
        description: `Receita cresceu ${revenue.growth.toFixed(1)}% no último período, superando a meta de ${targetGrowth}%`,
        impact: 'high',
        confidence: 95,
        actionable: true,
        category: 'revenue',
        metrics: {
          current: revenue.growth,
          target: targetGrowth,
          improvement: revenue.growth - targetGrowth
        },
        recommendations: [
          'Mantenha o momentum atual',
          'Identifique os fatores de sucesso',
          'Planeje expansão baseada nos resultados'
        ],
        timeframe: 'Contínuo'
      }
    }

    if (revenue.growth < 0) {
      return {
        id: 'revenue_decline',
        type: 'warning',
        title: 'Declínio na Receita',
        description: `Receita caiu ${Math.abs(revenue.growth).toFixed(1)}% comparado ao período anterior`,
        impact: 'high',
        confidence: 85,
        actionable: true,
        category: 'revenue',
        metrics: {
          current: revenue.growth,
          target: 0,
          improvement: Math.abs(revenue.growth)
        },
        recommendations: [
          'Investigue as causas do declínio',
          'Revise estratégias de precificação',
          'Foque na retenção de clientes existentes',
          'Analise a concorrência'
        ],
        timeframe: 'Imediato'
      }
    }

    return null
  }

  private analyzeChannels(data: AnalyticsData): Insight[] {
    const insights: Insight[] = []
    const { channels } = data
    
    if (!channels || channels.length === 0) {
      return insights
    }

    // Encontrar melhor canal
    const bestChannel = channels.reduce((best, current) => 
      current.conversionRate > best.conversionRate ? current : best
    )

    if (bestChannel.conversionRate > 30) {
      insights.push({
        id: 'best_channel',
        type: 'opportunity',
        title: 'Canal de Alto Desempenho',
        description: `${bestChannel.name} está gerando ${bestChannel.conversionRate.toFixed(1)}% de conversão, muito acima da média`,
        impact: 'high',
        confidence: 90,
        actionable: true,
        category: 'channels',
        metrics: {
          current: bestChannel.conversionRate,
          target: 25,
          improvement: bestChannel.conversionRate - 25
        },
        recommendations: [
          'Aumente o investimento neste canal',
          'Otimize ainda mais a conversão',
          'Replique a estratégia em canais similares'
        ],
        timeframe: '15 dias'
      })
    }

    // Encontrar canal com baixa performance
    const worstChannel = channels.reduce((worst, current) => 
      current.conversionRate < worst.conversionRate ? current : worst
    )

    if (worstChannel.conversionRate < 10) {
      insights.push({
        id: 'worst_channel',
        type: 'warning',
        title: 'Canal com Baixa Performance',
        description: `${worstChannel.name} está com apenas ${worstChannel.conversionRate.toFixed(1)}% de conversão`,
        impact: 'medium',
        confidence: 85,
        actionable: true,
        category: 'channels',
        metrics: {
          current: worstChannel.conversionRate,
          target: 15,
          improvement: 15 - worstChannel.conversionRate
        },
        recommendations: [
          'Analise a qualidade dos leads deste canal',
          'Otimize a estratégia de conversão',
          'Considere reduzir o investimento se não houver melhoria'
        ],
        timeframe: '30 dias'
      })
    }

    return insights
  }

  private analyzePerformance(data: AnalyticsData): Insight | null {
    const { performance } = data
    const idealResponseTime = 5 // 5 minutos ideal
    
    if (performance.responseTime > idealResponseTime * 2) {
      return {
        id: 'slow_response',
        type: 'warning',
        title: 'Tempo de Resposta Elevado',
        description: `Tempo médio de resposta de ${performance.responseTime}min está muito acima do ideal de ${idealResponseTime}min`,
        impact: 'medium',
        confidence: 90,
        actionable: true,
        category: 'performance',
        metrics: {
          current: performance.responseTime,
          target: idealResponseTime,
          improvement: performance.responseTime - idealResponseTime
        },
        recommendations: [
          'Implemente automação de respostas',
          'Treine a equipe em resposta rápida',
          'Use templates de resposta pré-definidos',
          'Configure alertas para leads quentes'
        ],
        timeframe: '7 dias'
      }
    }

    return null
  }

  private analyzeTrends(data: AnalyticsData): Insight[] {
    const insights: Insight[] = []
    const { trends } = data
    
    if (trends.length < 3) return insights

    // Calcular tendência de leads
    const recentTrends = trends.slice(-3)
    const leadsTrend = this.calculateTrend(recentTrends.map(t => t.leads))
    
    if (leadsTrend > 20) {
      insights.push({
        id: 'leads_growth',
        type: 'success',
        title: 'Crescimento Consistente de Leads',
        description: `Leads cresceram ${leadsTrend.toFixed(1)}% nos últimos 3 períodos`,
        impact: 'medium',
        confidence: 80,
        actionable: true,
        category: 'trends',
        metrics: {
          current: leadsTrend,
          target: 10,
          improvement: leadsTrend - 10
        },
        recommendations: [
          'Mantenha as estratégias que estão funcionando',
          'Aumente a capacidade de processamento',
          'Prepare a equipe para o crescimento'
        ],
        timeframe: 'Contínuo'
      })
    }

    return insights
  }

  private forecastLeads(data: AnalyticsData): Forecast | null {
    const { trends } = data
    if (trends.length < 3) return null

    const recentLeads = trends.slice(-3).map(t => t.leads)
    const growthRate = this.calculateGrowthRate(recentLeads)
    
    const current = data.leads.total
    const nextMonth = Math.round(current * (1 + growthRate / 100))
    const nextQuarter = Math.round(current * Math.pow(1 + growthRate / 100, 3))
    const nextYear = Math.round(current * Math.pow(1 + growthRate / 100, 12))

    return {
      metric: 'Leads',
      current,
      predicted: {
        nextMonth,
        nextQuarter,
        nextYear
      },
      confidence: Math.min(95, 70 + (trends.length * 5)),
      factors: [
        'Tendência histórica de crescimento',
        'Sazonalidade do mercado',
        'Investimento em marketing'
      ],
      recommendations: [
        'Aumente a capacidade de processamento',
        'Prepare a equipe para o crescimento',
        'Monitore a qualidade dos leads'
      ]
    }
  }

  private forecastRevenue(data: AnalyticsData): Forecast | null {
    const { trends } = data
    if (trends.length < 3) return null

    const recentRevenue = trends.slice(-3).map(t => t.revenue)
    const growthRate = this.calculateGrowthRate(recentRevenue)
    
    const current = data.revenue.total
    const nextMonth = Math.round(current * (1 + growthRate / 100))
    const nextQuarter = Math.round(current * Math.pow(1 + growthRate / 100, 3))
    const nextYear = Math.round(current * Math.pow(1 + growthRate / 100, 12))

    return {
      metric: 'Receita',
      current,
      predicted: {
        nextMonth,
        nextQuarter,
        nextYear
      },
      confidence: Math.min(90, 65 + (trends.length * 5)),
      factors: [
        'Tendência de crescimento da receita',
        'Conversão de leads',
        'Valor médio por negócio'
      ],
      recommendations: [
        'Foque na conversão de leads qualificados',
        'Aumente o valor médio por negócio',
        'Melhore a retenção de clientes'
      ]
    }
  }

  private forecastConversion(data: AnalyticsData): Forecast | null {
    const { trends } = data
    if (trends.length < 3) return null

    const recentConversion = trends.slice(-3).map(t => t.conversionRate)
    const avgConversion = recentConversion.reduce((sum, rate) => sum + rate, 0) / recentConversion.length
    
    return {
      metric: 'Taxa de Conversão',
      current: data.leads.conversionRate,
      predicted: {
        nextMonth: Math.round(avgConversion * 1.02),
        nextQuarter: Math.round(avgConversion * 1.05),
        nextYear: Math.round(avgConversion * 1.15)
      },
      confidence: 75,
      factors: [
        'Média histórica de conversão',
        'Melhorias no processo de vendas',
        'Qualidade dos leads'
      ],
      recommendations: [
        'Otimize o funil de vendas',
        'Melhore a qualificação de leads',
        'Treine a equipe em técnicas de conversão'
      ]
    }
  }

  private calculateTrend(values: number[]): number {
    if (values.length < 2) return 0
    
    const first = values[0]
    const last = values[values.length - 1]
    
    return ((last - first) / first) * 100
  }

  private calculateGrowthRate(values: number[]): number {
    if (values.length < 2) return 0
    
    let totalGrowth = 0
    for (let i = 1; i < values.length; i++) {
      const growth = ((values[i] - values[i-1]) / values[i-1]) * 100
      totalGrowth += growth
    }
    
    return totalGrowth / (values.length - 1)
  }
}
