'use client'

import { useState, useEffect } from 'react'
import { useLeadershipRedirect } from '@/hooks/use-subscription-redirect'
import { createClient } from '@/lib/supabase/client'
import { getLeadershipDashboardMetrics } from '@/services/dashboard/get-leadership-metrics'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Users, 
  BarChart3, 
  TrendingUp, 
  UserPlus,
  Plus,
  Trophy,
  ArrowUpRight,
  Star
} from 'lucide-react'

export default function LeadershipDashboardPage() {
  const { loading: redirectLoading } = useLeadershipRedirect()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalAgents: 0,
    monthlyLeads: 0,
    conversionRate: 0,
    groupPerformance: 0,
    topPerformer: null as { name: string; performance: number } | null,
    newThisMonth: 0
  })
  const [topAgents, setTopAgents] = useState<Array<{
    id: string
    name: string
    leads: number
    conversions: number
    performance: number
    rank: number
  }>>([])
  const supabase = createClient()

  useEffect(() => {
    if (redirectLoading) return

    const loadMetrics = async () => {
      try {
        setLoading(true)
        const { data: { session } } = await supabase.auth.getSession()
        
        if (!session?.user) {
          return
        }

        const metrics = await getLeadershipDashboardMetrics({
          userId: session.user.id,
          supabase
        })

        setStats({
          totalAgents: metrics.totalAgents,
          monthlyLeads: metrics.monthlyLeads,
          conversionRate: metrics.conversionRate,
          groupPerformance: metrics.groupPerformance,
          topPerformer: metrics.topPerformer,
          newThisMonth: metrics.newThisMonth
        })
        setTopAgents(metrics.topAgents)
      } catch (error) {
        console.error('Error loading leadership metrics:', error)
      } finally {
        setLoading(false)
      }
    }

    loadMetrics()
  }, [redirectLoading, supabase])

  if (redirectLoading || loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Grupo Alpha</h1>
          <p className="text-gray-600">Gerencie seus corretores e acompanhe a performance</p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="secondary" className="bg-purple-100 text-purple-800">
            <Trophy className="h-3 w-3 mr-1" />
            Líder do Grupo
          </Badge>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Corretor
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Corretores</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAgents}</div>
            <p className="text-xs text-muted-foreground">
              +{stats.newThisMonth} este mês
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Leads do Mês</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.monthlyLeads}</div>
            <p className="text-xs text-muted-foreground">
              +12% vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Conversão</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.conversionRate}%</div>
            <p className="text-xs text-muted-foreground">
              +2.1% vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance do Grupo</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
              <div className="text-2xl font-bold">{stats.groupPerformance}%</div>
            <p className="text-xs text-muted-foreground">
              Performance do grupo
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Agents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Ranking de Corretores</CardTitle>
            <CardDescription>
              Top performers do seu grupo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topAgents.map((agent) => (
                <div key={agent.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-purple-100">
                      {agent.rank <= 3 ? (
                        <Trophy className="h-4 w-4 text-purple-600" />
                      ) : (
                        <span className="text-sm font-medium text-purple-600">#{agent.rank}</span>
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{agent.name}</p>
                      <p className="text-sm text-gray-500">{agent.leads} leads • {agent.conversions} conversões</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{agent.performance}%</p>
                    <Badge 
                      variant={agent.performance >= 90 ? 'default' : agent.performance >= 80 ? 'secondary' : 'outline'}
                      className={agent.performance >= 90 ? 'bg-green-100 text-green-800' : ''}
                    >
                      {agent.performance >= 90 ? 'Excelente' : agent.performance >= 80 ? 'Bom' : 'Regular'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Métricas do Grupo</CardTitle>
            <CardDescription>
              Performance geral e distribuição
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Performance Média</span>
                <span className="text-sm text-gray-500">{stats.groupPerformance}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full" 
                  style={{ width: `${stats.groupPerformance}%` }}
                ></div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Taxa de Conversão</span>
                <span className="text-sm text-green-600">{stats.conversionRate}%</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Top Performer</span>
                <span className="text-sm font-bold">{stats.topPerformer?.name || 'N/A'}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Leads Totais</span>
                <span className="text-sm font-bold">{stats.monthlyLeads}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
          <CardDescription>
            Gerencie seus corretores e acompanhe performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
              <Plus className="h-6 w-6" />
              <span>Adicionar Corretor</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
              <Trophy className="h-6 w-6" />
              <span>Ver Ranking</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
              <BarChart3 className="h-6 w-6" />
              <span>Relatórios</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
