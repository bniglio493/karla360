'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Building2,
  MessageSquare,
  DollarSign,
  Activity,
  Target,
  Calendar,
  Download,
  RefreshCw
} from 'lucide-react'
import { useRouter } from 'next/navigation'

interface AnalyticsData {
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

export default function AdminAnalyticsPage() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('30d')
  const [selectedMetric, setSelectedMetric] = useState('revenue')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    loadAnalyticsData()
  }, [timeRange])

  const loadAnalyticsData = async () => {
    try {
      setLoading(true)
      
      // Importar serviço de métricas reais
      const { getAdminDashboardMetrics } = await import('@/services/dashboard/get-admin-metrics')
      
      // Buscar métricas reais do banco de dados
      const realData = await getAdminDashboardMetrics({
        timeRange: timeRange as '7d' | '30d' | '90d' | '1y',
        supabase
      })

      setAnalyticsData(realData)
    } catch (error) {
      console.error('Error loading analytics data:', error)
      // Em caso de erro, manter dados zerados (não mock)
      setAnalyticsData({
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
      })
    } finally {
      setLoading(false)
    }
  }

  const getGrowthIcon = (growth: number) => {
    return growth > 0 ? (
      <TrendingUp className="h-4 w-4 text-green-600" />
    ) : (
      <TrendingDown className="h-4 w-4 text-red-600" />
    )
  }

  const getGrowthColor = (growth: number) => {
    return growth > 0 ? 'text-green-600' : 'text-red-600'
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount)
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('pt-BR').format(num)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 bg-gray-200 rounded w-64 animate-pulse"></div>
          <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600 mt-2">Relatórios e métricas do sistema</p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">7 dias</SelectItem>
              <SelectItem value="30d">30 dias</SelectItem>
              <SelectItem value="90d">90 dias</SelectItem>
              <SelectItem value="1y">1 ano</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => loadAnalyticsData()}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analyticsData?.revenue.total || 0)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getGrowthIcon(analyticsData?.revenue.growth || 0)}
              <span className={`ml-1 ${getGrowthColor(analyticsData?.revenue.growth || 0)}`}>
                +{analyticsData?.revenue.growth}% este mês
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuários Ativos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(analyticsData?.users.active || 0)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getGrowthIcon(analyticsData?.users.growth || 0)}
              <span className={`ml-1 ${getGrowthColor(analyticsData?.users.growth || 0)}`}>
                +{analyticsData?.users.growth}% este mês
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mensagens</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(analyticsData?.usage.totalMessages || 0)}</div>
            <p className="text-xs text-muted-foreground">
              mensagens processadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Uptime</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData?.performance.systemUptime}%</div>
            <p className="text-xs text-muted-foreground">
              Taxa de erro: {analyticsData?.performance.errorRate}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Receita por Plano</CardTitle>
            <CardDescription>Distribuição da receita por tipo de assinatura</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm font-medium">Corretor</span>
                </div>
                <div className="text-right">
                  <div className="font-medium">{formatCurrency(analyticsData?.revenue.byPlan.CORRETOR || 0)}</div>
                  <div className="text-sm text-gray-500">
                    {analyticsData?.revenue.total ? Math.round(((analyticsData.revenue.byPlan.CORRETOR / analyticsData.revenue.total) * 100)) : 0}%
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-sm font-medium">Imobiliária</span>
                </div>
                <div className="text-right">
                  <div className="font-medium">{formatCurrency(analyticsData?.revenue.byPlan.IMOBILIARIA || 0)}</div>
                  <div className="text-sm text-gray-500">
                    {analyticsData?.revenue.total ? Math.round(((analyticsData.revenue.byPlan.IMOBILIARIA / analyticsData.revenue.total) * 100)) : 0}%
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                  <span className="text-sm font-medium">Broker</span>
                </div>
                <div className="text-right">
                  <div className="font-medium">{formatCurrency(analyticsData?.revenue.byPlan.BROKER || 0)}</div>
                  <div className="text-sm text-gray-500">
                    {analyticsData?.revenue.total ? Math.round(((analyticsData.revenue.byPlan.BROKER / analyticsData.revenue.total) * 100)) : 0}%
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Usuários por Tipo</CardTitle>
            <CardDescription>Distribuição dos usuários por tipo de conta</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm font-medium">Corretor</span>
                </div>
                <div className="text-right">
                  <div className="font-medium">{formatNumber(analyticsData?.users.byType.CORRETOR || 0)}</div>
                  <div className="text-sm text-gray-500">
                    {analyticsData?.users.total ? Math.round(((analyticsData.users.byType.CORRETOR / analyticsData.users.total) * 100)) : 0}%
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-sm font-medium">Imobiliária</span>
                </div>
                <div className="text-right">
                  <div className="font-medium">{formatNumber(analyticsData?.users.byType.IMOBILIARIA || 0)}</div>
                  <div className="text-sm text-gray-500">
                    {analyticsData?.users.total ? Math.round(((analyticsData.users.byType.IMOBILIARIA / analyticsData.users.total) * 100)) : 0}%
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                  <span className="text-sm font-medium">Broker</span>
                </div>
                <div className="text-right">
                  <div className="font-medium">{formatNumber(analyticsData?.users.byType.BROKER || 0)}</div>
                  <div className="text-sm text-gray-500">
                    {analyticsData?.users.total ? Math.round(((analyticsData.users.byType.BROKER / analyticsData.users.total) * 100)) : 0}%
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="h-5 w-5 mr-2" />
              Tempo de Resposta
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{analyticsData?.performance.avgResponseTime}s</div>
            <p className="text-sm text-gray-500 mt-2">
              Tempo médio de resposta do sistema
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              Uptime
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{analyticsData?.performance.systemUptime}%</div>
            <p className="text-sm text-gray-500 mt-2">
              Disponibilidade do sistema
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="h-5 w-5 mr-2" />
              Taxa de Erro
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{analyticsData?.performance.errorRate}%</div>
            <p className="text-sm text-gray-500 mt-2">
              Erros por 1000 requisições
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="h-5 w-5 mr-2" />
              Satisfação
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">{analyticsData?.performance.customerSatisfaction}/5</div>
            <p className="text-sm text-gray-500 mt-2">
              Avaliação média dos clientes
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Usage Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Estatísticas de Uso</CardTitle>
          <CardDescription>Métricas de utilização do sistema</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{formatNumber(analyticsData?.usage.totalMessages || 0)}</div>
              <p className="text-sm text-gray-500">Mensagens</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{formatNumber(analyticsData?.usage.totalLeads || 0)}</div>
              <p className="text-sm text-gray-500">Leads</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{formatNumber(analyticsData?.usage.totalProperties || 0)}</div>
              <p className="text-sm text-gray-500">Propriedades</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{formatNumber(analyticsData?.usage.aiTokens || 0)}</div>
              <p className="text-sm text-gray-500">Tokens IA</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">{analyticsData?.usage.storageUsed} GB</div>
              <p className="text-sm text-gray-500">Armazenamento</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top Features */}
      <Card>
        <CardHeader>
          <CardTitle>Funcionalidades Mais Usadas</CardTitle>
          <CardDescription>Ranking das funcionalidades por uso e satisfação</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analyticsData?.topFeatures.map((feature, index) => (
              <div key={feature.name} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                  </div>
                  <div>
                    <div className="font-medium">{feature.name}</div>
                    <div className="text-sm text-gray-500">
                      {feature.usage}% dos usuários
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="text-sm font-medium">{feature.satisfaction}/5</div>
                    <div className="text-xs text-gray-500">Satisfação</div>
                  </div>
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${feature.usage}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Monthly Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Tendências Mensais</CardTitle>
          <CardDescription>Evolução dos principais indicadores</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <div className="text-sm font-medium text-gray-500">Mês</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Receita</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Usuários</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Leads</div>
              </div>
            </div>
            {analyticsData?.monthlyTrends.map((trend, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-4 py-2 border-b last:border-b-0">
                <div className="font-medium">{trend.month}</div>
                <div className="text-green-600 font-medium">{formatCurrency(trend.revenue)}</div>
                <div className="text-blue-600 font-medium">{formatNumber(trend.users)}</div>
                <div className="text-purple-600 font-medium">{formatNumber(trend.leads)}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
