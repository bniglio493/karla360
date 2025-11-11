'use client'

import { useState, useEffect } from 'react'
import { useBrokerRedirect } from '@/hooks/use-subscription-redirect'
import { createClient } from '@/lib/supabase/client'
import { getBrokerDashboardMetrics } from '@/services/dashboard/get-broker-metrics'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  Users,
  Building2,
  Calendar,
  Download,
  Filter
} from 'lucide-react'

export default function BrokerAnalyticsPage() {
  const { loading: redirectLoading } = useBrokerRedirect()
  const [selectedPeriod, setSelectedPeriod] = useState('30d')
  const [loading, setLoading] = useState(true)
  const [analytics, setAnalytics] = useState({
    totalRevenue: 0,
    revenueGrowth: 0,
    totalUsers: 0,
    usersGrowth: 0,
    totalOrganizations: 0,
    organizationsGrowth: 0,
    averagePerformance: 0,
    performanceGrowth: 0
  })
  const [revenueData, setRevenueData] = useState<Array<{ month: string; revenue: number; growth: number }>>([])
  const [organizationPerformance, setOrganizationPerformance] = useState<Array<{
    name: string
    revenue: number
    users: number
    performance: number
    growth: number
  }>>([])
  const [userGrowthData, setUserGrowthData] = useState<Array<{ month: string; users: number; newUsers: number }>>([])
  const supabase = createClient()

  useEffect(() => {
    if (redirectLoading) return
    
    const loadMetrics = async () => {
      try {
        setLoading(true)
        const { data: { session } } = await supabase.auth.getSession()
        
        const metrics = await getBrokerDashboardMetrics({
          userId: session?.user?.id,
          timeRange: selectedPeriod as '7d' | '30d' | '90d' | '1y',
          supabase
        })

        setAnalytics({
          totalRevenue: metrics.totalRevenue,
          revenueGrowth: metrics.revenueGrowth,
          totalUsers: metrics.totalUsers,
          usersGrowth: metrics.usersGrowth,
          totalOrganizations: metrics.totalOrganizations,
          organizationsGrowth: metrics.organizationsGrowth,
          averagePerformance: metrics.averagePerformance,
          performanceGrowth: metrics.performanceGrowth
        })
        setRevenueData(metrics.revenueData)
        setOrganizationPerformance(metrics.organizationPerformance)
        setUserGrowthData(metrics.userGrowthData)
      } catch (error) {
        console.error('Error loading broker metrics:', error)
      } finally {
        setLoading(false)
      }
    }

    loadMetrics()
  }, [selectedPeriod, redirectLoading, supabase])

  if (redirectLoading || loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600">Visão consolidada de todas as suas imobiliárias</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
            >
              <option value="7d">Últimos 7 dias</option>
              <option value="30d">Últimos 30 dias</option>
              <option value="90d">Últimos 90 dias</option>
              <option value="1y">Último ano</option>
            </select>
          </div>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R$ {(analytics.totalRevenue / 1000000).toFixed(1)}M
            </div>
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              {analytics.revenueGrowth > 0 ? (
                <TrendingUp className="h-3 w-3 text-green-600" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-600" />
              )}
              <span className={analytics.revenueGrowth > 0 ? 'text-green-600' : 'text-red-600'}>
                +{analytics.revenueGrowth}%
              </span>
              <span>vs período anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalUsers}</div>
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-green-600">+{analytics.usersGrowth}%</span>
              <span>vs período anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Imobiliárias</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalOrganizations}</div>
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-green-600">+{analytics.organizationsGrowth}%</span>
              <span>vs período anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance Média</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.averagePerformance}%</div>
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-green-600">+{analytics.performanceGrowth}%</span>
              <span>vs período anterior</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Evolução da Receita</CardTitle>
            <CardDescription>
              Receita mensal consolidada de todas as imobiliárias
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {revenueData.map((data, index) => (
                <div key={data.month} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 text-sm font-medium text-gray-500">{data.month}</div>
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ 
                          width: `${(data.revenue / Math.max(...revenueData.map(d => d.revenue))) * 100}%` 
                        }}
                      ></div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      R$ {(data.revenue / 1000).toFixed(0)}k
                    </div>
                    <div className={`text-xs ${data.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {data.growth > 0 ? '+' : ''}{data.growth}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Crescimento de Usuários</CardTitle>
            <CardDescription>
              Evolução do número de usuários ativos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {userGrowthData.map((data, index) => (
                <div key={data.month} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 text-sm font-medium text-gray-500">{data.month}</div>
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full" 
                        style={{ 
                          width: `${(data.users / Math.max(...userGrowthData.map(d => d.users))) * 100}%` 
                        }}
                      ></div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{data.users} usuários</div>
                    <div className="text-xs text-green-600">
                      +{data.newUsers} novos
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Organization Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Performance por Imobiliária</CardTitle>
          <CardDescription>
            Ranking de performance das suas imobiliárias
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {organizationPerformance.map((org, index) => (
              <div key={org.name} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100">
                    <span className="text-sm font-medium text-blue-600">#{index + 1}</span>
                  </div>
                  <div>
                    <p className="font-medium">{org.name}</p>
                    <p className="text-sm text-gray-500">{org.users} usuários</p>
                  </div>
                </div>
                <div className="flex items-center space-x-6">
                  <div className="text-right">
                    <p className="text-sm font-medium">R$ {(org.revenue / 1000).toFixed(0)}k</p>
                    <p className="text-xs text-gray-500">Receita</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{org.performance}%</p>
                    <p className="text-xs text-gray-500">Performance</p>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-medium ${org.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {org.growth > 0 ? '+' : ''}{org.growth}%
                    </div>
                    <p className="text-xs text-gray-500">Crescimento</p>
                  </div>
                  <Badge 
                    variant={org.performance >= 90 ? 'default' : org.performance >= 80 ? 'secondary' : 'outline'}
                    className={org.performance >= 90 ? 'bg-green-100 text-green-800' : ''}
                  >
                    {org.performance >= 90 ? 'Excelente' : org.performance >= 80 ? 'Bom' : 'Regular'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Insights Principais</CardTitle>
            <CardDescription>
              Principais descobertas dos seus dados
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                <div>
                  <p className="text-sm font-medium">Crescimento Consistente</p>
                  <p className="text-xs text-gray-500">
                    Sua receita cresceu 15.2% no último período, superando a média do mercado.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"></div>
                <div>
                  <p className="text-sm font-medium">Prime Realty em Destaque</p>
                  <p className="text-xs text-gray-500">
                    Esta imobiliária representa 10.4% da sua receita total com 95% de performance.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 rounded-full bg-yellow-500 mt-2"></div>
                <div>
                  <p className="text-sm font-medium">Oportunidade de Melhoria</p>
                  <p className="text-xs text-gray-500">
                    Dream Homes tem potencial para melhorar sua performance atual de 75%.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Próximas Ações</CardTitle>
            <CardDescription>
              Recomendações baseadas nos seus dados
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 rounded-full bg-purple-500 mt-2"></div>
                <div>
                  <p className="text-sm font-medium">Expandir Equipe</p>
                  <p className="text-xs text-gray-500">
                    Considere adicionar mais corretores nas imobiliárias de melhor performance.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 rounded-full bg-orange-500 mt-2"></div>
                <div>
                  <p className="text-sm font-medium">Treinamento</p>
                  <p className="text-xs text-gray-500">
                    Implemente programas de capacitação para as imobiliárias com menor performance.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 rounded-full bg-red-500 mt-2"></div>
                <div>
                  <p className="text-sm font-medium">Atenção Especial</p>
                  <p className="text-xs text-gray-500">
                    Luxury Properties precisa de intervenção urgente com performance de 60%.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
