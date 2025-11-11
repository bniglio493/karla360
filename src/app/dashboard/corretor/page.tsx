'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { UserCheck, MessageSquare, BarChart3, TrendingUp, Plus, Eye, Target } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { getCorretorDashboardMetrics } from '@/services/dashboard/get-real-metrics'

export default function CorretorDashboard() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalLeads: 0,
    qualifiedLeads: 0,
    closedDeals: 0,
    revenue: 0,
    leadGrowth: 0,
    revenueGrowth: 0,
    unreadMessages: 0,
    goalProgress: 0
  })
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      try {
        if (!supabase) return
        const { data: { session } } = await supabase.auth.getSession()
        
        if (!session?.user) {
          router.push('/auth/signin')
          return
        }

        setUser(session.user)
        
        // Buscar dados reais após autenticação
        await fetchRealStats(session.user.id)
      } catch (error) {
        console.error('Error getting user:', error)
        router.push('/auth/signin')
      } finally {
        setLoading(false)
      }
    }

    getUser()
  }, [router, supabase])

  // Função para buscar estatísticas REAIS do Supabase
  // Agora usando o serviço centralizado getCorretorDashboardMetrics
  const fetchRealStats = async (userId: string) => {
    try {
      if (!supabase) return

      // Usar o serviço centralizado para buscar métricas
      const metrics = await getCorretorDashboardMetrics({
        userId,
        supabase
      })

      // Atualizar estado com dados REAIS do serviço
      setStats({
        totalLeads: metrics.totalLeads,
        qualifiedLeads: metrics.qualifiedLeads,
        closedDeals: metrics.closedDeals,
        revenue: metrics.revenue,
        leadGrowth: metrics.leadGrowth,
        revenueGrowth: metrics.revenueGrowth,
        unreadMessages: metrics.unreadMessages,
        goalProgress: metrics.goalProgress
      })

    } catch (error) {
      console.error('Error fetching real stats:', error)
      toast.error('Erro ao carregar estatísticas')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
          <span>Carregando dashboard...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="px-6 pt-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center space-x-3">
          <UserCheck className="h-8 w-8 text-green-600" />
          <span>Dashboard Corretor</span>
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Foque nas suas vendas e relacionamento com clientes
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="border-green-200 dark:border-green-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total de Leads
            </CardTitle>
            <Target className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats.totalLeads}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.leadGrowth > 0 ? '+' : ''}{stats.leadGrowth.toFixed(1)}% este mês
            </p>
          </CardContent>
        </Card>

        <Card className="border-green-200 dark:border-green-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Leads Qualificados
            </CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats.qualifiedLeads}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.totalLeads > 0 
                ? Math.round((stats.qualifiedLeads / stats.totalLeads) * 100)
                : 0}% do total
            </p>
          </CardContent>
        </Card>

        <Card className="border-green-200 dark:border-green-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Deals Fechados
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats.closedDeals}
            </div>
            <p className="text-xs text-muted-foreground">
              Taxa de conversão: {stats.qualifiedLeads > 0
                ? Math.round((stats.closedDeals / stats.qualifiedLeads) * 100)
                : 0}%
            </p>
          </CardContent>
        </Card>

        <Card className="border-green-200 dark:border-green-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Receita Mensal
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              € {(stats.revenue / 1000).toFixed(0)}K
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.closedDeals} {stats.closedDeals === 1 ? 'venda fechada' : 'vendas fechadas'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="border-green-200 dark:border-green-700">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-green-600" />
              <span>Inbox de Leads</span>
            </CardTitle>
            <CardDescription>
              Gerencie suas conversas e leads ativos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Mensagens não lidas
                </span>
                <span className="text-sm font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
                  {stats.unreadMessages}
                </span>
              </div>
              <div className="flex space-x-2">
                <Button className="flex-1" onClick={() => router.push('/dashboard/corretor/inbox')}>
                  <Eye className="h-4 w-4 mr-2" />
                  Ver Inbox
                </Button>
                <Button variant="outline" onClick={() => router.push('/dashboard/corretor/crm')}>
                  <Target className="h-4 w-4 mr-2" />
                  CRM
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200 dark:border-green-700">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-green-600" />
              <span>Performance</span>
            </CardTitle>
            <CardDescription>
              Acompanhe seus resultados e métricas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Meta mensal
                </span>
                <span className={`text-sm font-medium px-2 py-1 rounded-full ${
                  stats.goalProgress >= 70 ? 'text-green-600 bg-green-100' : 
                  stats.goalProgress >= 40 ? 'text-yellow-600 bg-yellow-100' : 
                  'text-red-600 bg-red-100'
                }`}>
                  {stats.goalProgress > 0 ? `${stats.goalProgress}%` : 'Sem meta'}
                </span>
              </div>
              <div className="flex space-x-2">
                <Button className="flex-1" onClick={() => router.push('/dashboard/corretor/analytics')}>
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Ver Analytics
                </Button>
                <Button variant="outline" onClick={() => router.push('/dashboard/corretor/gamification')}>
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Ranking
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="border-green-200 dark:border-green-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5 text-green-600" />
            <span>Ações Rápidas</span>
          </CardTitle>
          <CardDescription>
            Acesso rápido às principais funcionalidades do Corretor
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Button 
              variant="outline" 
              className="h-20 flex flex-col space-y-2 border-green-200 hover:bg-green-50"
              onClick={() => router.push('/dashboard/corretor/properties')}
            >
              <Target className="h-6 w-6 text-green-600" />
              <span>Propriedades</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex flex-col space-y-2 border-green-200 hover:bg-green-50"
              onClick={() => router.push('/dashboard/corretor/calendar')}
            >
              <TrendingUp className="h-6 w-6 text-green-600" />
              <span>Agenda</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex flex-col space-y-2 border-green-200 hover:bg-green-50"
              onClick={() => router.push('/dashboard/corretor/planning')}
            >
              <Target className="h-6 w-6 text-green-600" />
              <span>Planejamento</span>
            </Button>
          </div>
        </CardContent>
      </Card>

    </div>
  )
}