'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  TrendingUp, 
  TrendingDown,
  Users, 
  DollarSign, 
  Target,
  MessageSquare,
  MessageCircle,
  Phone,
  Mail,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Download,
  Loader2,
  RefreshCw
} from 'lucide-react'
import { cn } from '@/lib/utils'
import dynamic from 'next/dynamic'
import { corretorAnalyticsFallback } from '@/lib/analytics/corretor-fallback'
import type { CorretorAnalyticsData } from '@/types/analytics'
import type { MetricData } from '@/components/analytics/RealTimeMetrics'

// Lazy load componentes pesados de analytics
const InteractiveChart = dynamic(() => import('@/components/analytics/InteractiveChart').then(mod => ({ default: mod.InteractiveChart })), {
  loading: () => <div className="h-64 flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>,
  ssr: false
})

const RealTimeMetrics = dynamic(() => import('@/components/analytics/RealTimeMetrics').then(mod => ({ default: mod.RealTimeMetrics })), {
  loading: () => <div className="h-32 flex items-center justify-center"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div></div>,
  ssr: false
})

const InsightsPanel = dynamic(() => import('@/components/analytics/InsightsPanel').then(mod => ({ default: mod.InsightsPanel })), {
  loading: () => <div className="h-48 flex items-center justify-center"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div></div>,
  ssr: false
})

const ReportExporter = dynamic(() => import('@/components/analytics/ReportExporter').then(mod => ({ default: mod.ReportExporter })), {
  loading: () => <div className="h-16 flex items-center justify-center"><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div></div>,
  ssr: false
})
import { useAnalyticsInsights } from '@/hooks/use-analytics-insights'
import { useAnalytics } from '@/hooks/useAnalytics'
import { toast } from 'sonner'

const teamPerformance = [
  { name: 'Ana Silva', leads: 45, qualified: 18, won: 8, revenue: 2400000, growth: 15.2 },
  { name: 'Carlos Santos', leads: 38, qualified: 15, won: 6, revenue: 1800000, growth: 8.7 },
  { name: 'Maria Costa', leads: 32, qualified: 12, won: 5, revenue: 1500000, growth: 22.1 },
  { name: 'Pedro Lima', leads: 28, qualified: 10, won: 4, revenue: 1200000, growth: -5.3 },
  { name: 'Lucia Ferreira', leads: 25, qualified: 8, won: 3, revenue: 900000, growth: 12.8 },
]

export default function AnalyticsPage() {
  const { data: analyticsData, loading, error, refresh, exportReport } = useAnalytics('corretor')
  const [selectedPeriod, setSelectedPeriod] = useState('30d')
  const [selectedMetric, setSelectedMetric] = useState('revenue')
  const [activeTab, setActiveTab] = useState<'overview' | 'insights' | 'reports'>('overview')

  const corretorAnalytics = analyticsData && 'funnel' in analyticsData
    ? (analyticsData as CorretorAnalyticsData)
    : null

  const effectiveAnalytics = corretorAnalytics ?? corretorAnalyticsFallback
  const { insights, loading: insightsLoading, refreshInsights } = useAnalyticsInsights(effectiveAnalytics)

  const handleExport = async (format: 'pdf' | 'excel' | 'csv') => {
    try {
      await exportReport(format)
      toast.success(`Relatório exportado em ${format.toUpperCase()}`)
    } catch (error) {
      toast.error('Erro ao exportar relatório')
    }
  }

  const funnelData = effectiveAnalytics.funnel ?? []
  const channelData = effectiveAnalytics.channels ?? []
  const monthlyStats = effectiveAnalytics.monthlyStats ?? []
  const realTimeMetricsData = effectiveAnalytics.realTimeMetrics

  useEffect(() => {
    if (error) {
      toast.warning('Dados em modo demonstrativo', {
        description: 'Não foi possível carregar os dados reais. Exibindo dados exemplo para continuidade da visualização.',
      })
    }
  }, [error])

  const safeNumber = useCallback((value: unknown, fallback = 0) => {
    const numeric = typeof value === 'number' ? value : Number(value)
    return Number.isFinite(numeric) ? numeric : fallback
  }, [])

  const channelChartData = useMemo(() => {
    return channelData.map(channel => {
      const leads = safeNumber(channel?.leads)
      const qualified = safeNumber(channel?.qualified)
      const won = safeNumber(channel?.won)
      const revenue = safeNumber(channel?.revenue)
      const conversionRate = channel?.conversionRate ?? (leads > 0 ? Number(((won / leads) * 100).toFixed(1)) : 0)
      const qualifiedRate = leads > 0 ? Number(((qualified / leads) * 100).toFixed(1)) : 0
      const trendValue = Number((qualifiedRate - 20).toFixed(1))

      return {
        label: channel.name,
        value: leads,
        color: channel.color ?? 'bg-blue-500',
        trend: trendValue,
        metadata: {
          'Leads': leads,
          'Qualificados': qualified,
          'Fechados': won,
          'Conversão': `${conversionRate.toFixed(1)}%`,
          'Receita': new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(revenue)
        }
      }
    })
  }, [channelData, safeNumber])

  const funnelChartData = useMemo(() => {
    return funnelData.map(stage => {
      const count = safeNumber(stage?.count)
      const percentage = safeNumber(stage?.percentage)
      return {
        label: stage.stage,
        value: count,
        color: stage.color ?? 'bg-blue-500',
        metadata: {
          'Porcentagem': `${percentage.toFixed(1)}%`,
          'Contagem': count
        }
      }
    })
  }, [funnelData, safeNumber])

  const monthlyChartData = useMemo(() => {
    return monthlyStats.map(month => {
      const leads = safeNumber(month?.leads)
      const revenue = safeNumber(month?.revenue)
      return {
        label: month.month,
        value: leads,
        metadata: {
          'Leads': leads,
          'Receita': new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(revenue)
        }
      }
    })
  }, [monthlyStats, safeNumber])

  const realTimeMetrics = useMemo<MetricData[]>(() => {
    if (!realTimeMetricsData) return []
    const now = new Date()

    const buildMetric = (
      id: string,
      label: string,
      value: number,
      unit: MetricData['unit'],
      icon: MetricData['icon'],
      color: string,
      description: string
    ): MetricData => {
      const normalizedValue = safeNumber(value)
      const status = normalizedValue > 0 ? 'up' : 'stable'
      return {
        id,
        label,
        value: normalizedValue,
        previousValue: normalizedValue,
        unit,
        trend: 0,
        status,
        icon,
        color,
        description,
        lastUpdated: now
      }
    }

    return [
      buildMetric(
        'revenue',
        'Receita de Hoje',
        realTimeMetricsData.todayRevenue,
        'currency',
        DollarSign,
        'bg-green-500',
        'Receita confirmada em negócios fechados hoje'
      ),
      buildMetric(
        'activeLeads',
        'Leads Ativos',
        realTimeMetricsData.activeLeads,
        'count',
        Users,
        'bg-blue-500',
        'Leads em acompanhamento pelos corretores'
      ),
      buildMetric(
        'unreadMessages',
        'Mensagens Pendentes',
        realTimeMetricsData.unreadMessages,
        'count',
        MessageSquare,
        'bg-orange-500',
        'Conversas aguardando resposta'
      ),
      buildMetric(
        'pendingTasks',
        'Tarefas do Dia',
        realTimeMetricsData.pendingTasks,
        'count',
        Calendar,
        'bg-purple-500',
        'Atividades que precisam de atenção'
      )
    ]
  }, [realTimeMetricsData, safeNumber])

  const handleRealTimeRefresh = useCallback(async () => {
    await Promise.allSettled([refresh(), refreshInsights()])
  }, [refresh, refreshInsights])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Carregando analytics...</span>
      </div>
    )
  }

  if (error && !analyticsData) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500 mb-4">Erro ao carregar dados: {error}</p>
        <Button onClick={refresh}>Tentar novamente</Button>
      </div>
    )
  }

  const periods = [
    { id: '7d', name: '7 dias' },
    { id: '30d', name: '30 dias' },
    { id: '90d', name: '90 dias' },
    { id: '1y', name: '1 ano' },
  ]

  const metrics = [
    { id: 'revenue', name: 'Receita' },
    { id: 'leads', name: 'Leads' },
    { id: 'conversion', name: 'Conversão' },
    { id: 'response', name: 'Resposta' },
  ]

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Analytics Avançado
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Dashboards interativos, insights de IA e relatórios automáticos
          </p>
        </div>
        <div className="flex space-x-3">
          <Button 
            variant="outline"
            onClick={() => setActiveTab('reports')}
          >
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filtros
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
        <Button
          variant={activeTab === 'overview' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('overview')}
          className="flex-1"
        >
          <BarChart3 className="h-4 w-4 mr-2" />
          Visão Geral
        </Button>
        <Button
          variant={activeTab === 'insights' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('insights')}
          className="flex-1"
        >
          <Target className="h-4 w-4 mr-2" />
          Insights IA
        </Button>
        <Button
          variant={activeTab === 'reports' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('reports')}
          className="flex-1"
        >
          <Download className="h-4 w-4 mr-2" />
          Relatórios
        </Button>
      </div>

      {/* Period and Metric Selectors - Only show on overview */}
      {activeTab === 'overview' && (
        <div className="flex items-center space-x-4">
          <div className="flex space-x-2">
            {periods.map((period) => (
              <Button
                key={period.id}
                variant={selectedPeriod === period.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedPeriod(period.id)}
              >
                {period.name}
              </Button>
            ))}
          </div>
          <div className="flex space-x-2">
            {metrics.map((metric) => (
              <Button
                key={metric.id}
                variant={selectedMetric === metric.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedMetric(metric.id)}
              >
                {metric.name}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Real-time Metrics */}
          <RealTimeMetrics 
            metrics={realTimeMetrics}
            onRefresh={handleRealTimeRefresh}
          />

          {/* Interactive Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <InteractiveChart
              title="Performance por Canal"
              description="Leads e conversão por canal de origem"
              data={channelChartData}
              type="bar"
              height={300}
              onDataPointClick={(point) => console.log('Canal clicado:', point)}
            />

            <InteractiveChart
              title="Funil de Vendas"
              description="Conversão por estágio do pipeline"
              data={funnelChartData}
              type="funnel"
              height={300}
            />
          </div>

          {/* Team Performance Chart */}
          <InteractiveChart
            title="Performance da Equipe"
            description="Top performers do mês"
            data={teamPerformance.map(member => ({
              label: member.name,
              value: member.revenue,
              color: member.growth > 0 ? 'bg-green-500' : 'bg-red-500',
              trend: member.growth,
              metadata: {
                'Leads': member.leads,
                'Qualificados': member.qualified,
                'Fechados': member.won,
                'Crescimento': `${member.growth > 0 ? '+' : ''}${member.growth}%`
              }
            }))}
            type="bar"
            height={250}
          />

          {/* Monthly Trend Chart */}
          <InteractiveChart
            title="Tendência Mensal"
            description="Evolução de leads e receita nos últimos 6 meses"
            data={monthlyChartData}
            type="line"
            height={300}
          />
        </div>
      )}

      {activeTab === 'insights' && (
        <InsightsPanel 
          insights={insights}
          loading={insightsLoading}
          onRefresh={refreshInsights}
        />
      )}

      {activeTab === 'reports' && (
        <ReportExporter />
      )}

      {/* WhatsApp Analytics Button - Keep for compatibility */}
      {activeTab === 'overview' && (
        <div className="flex justify-center">
          <Button 
            size="lg" 
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3"
            onClick={() => window.location.href = '/dashboard/corretor/analytics/whatsapp'}
          >
            <MessageCircle className="h-5 w-5 mr-2" />
            📱 Analytics WhatsApp (Baileys 6.6.0)
          </Button>
        </div>
      )}
    </div>
  )
}

