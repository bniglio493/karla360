'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Crown, Building2, Users, BarChart3, TrendingUp, Settings, Plus, Eye } from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function BrokerDashboard() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalImobiliarias: 12,
    totalAgents: 156,
    totalDeals: 89,
    revenue: 2450000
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
        
        // Buscar métricas reais
        const { getBrokerDashboardMetrics } = await import('@/services/dashboard/get-broker-metrics')
        const metrics = await getBrokerDashboardMetrics({
          userId: session.user.id,
          supabase
        })

        setStats({
          totalImobiliarias: metrics.totalOrganizations,
          totalAgents: metrics.totalUsers,
          totalDeals: 0, // TODO: Implementar quando houver tabela de deals
          revenue: metrics.totalRevenue
        })
      } catch (error) {
        console.error('Error getting user:', error)
        router.push('/auth/signin')
      } finally {
        setLoading(false)
      }
    }

    getUser()
  }, [router, supabase])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-yellow-600"></div>
          <span>Carregando dashboard...</span>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center space-x-3">
          <Crown className="h-8 w-8 text-yellow-600" />
          <span>Dashboard Broker</span>
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Gerencie sua rede de imobiliárias e tenha controle total sobre sua operação
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="border-yellow-200 dark:border-yellow-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Imobiliárias
            </CardTitle>
            <Building2 className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {stats.totalImobiliarias}
            </div>
            <p className="text-xs text-muted-foreground">
              +2 este mês
            </p>
          </CardContent>
        </Card>

        <Card className="border-yellow-200 dark:border-yellow-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Agentes
            </CardTitle>
            <Users className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {stats.totalAgents}
            </div>
            <p className="text-xs text-muted-foreground">
              +12 este mês
            </p>
          </CardContent>
        </Card>

        <Card className="border-yellow-200 dark:border-yellow-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Deals Fechados
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {stats.totalDeals}
            </div>
            <p className="text-xs text-muted-foreground">
              +23% vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card className="border-yellow-200 dark:border-yellow-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Receita Total
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              € {(stats.revenue / 1000000).toFixed(1)}M
            </div>
            <p className="text-xs text-muted-foreground">
              +15% vs mês anterior
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="border-yellow-200 dark:border-yellow-700">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building2 className="h-5 w-5 text-yellow-600" />
              <span>Gerenciar Imobiliárias</span>
            </CardTitle>
            <CardDescription>
              Cadastre e gerencie todas as imobiliárias da sua rede
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Imobiliárias ativas
                </span>
                <span className="text-sm font-medium text-yellow-600 bg-yellow-100 px-2 py-1 rounded-full">
                  {stats.totalImobiliarias}
                </span>
              </div>
              <div className="flex space-x-2">
                <Button className="flex-1" onClick={() => router.push('/dashboard/broker/organizations')}>
                  <Eye className="h-4 w-4 mr-2" />
                  Ver Todas
                </Button>
                <Button variant="outline" onClick={() => router.push('/dashboard/broker/organizations?new=true')}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nova
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-yellow-200 dark:border-yellow-700">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-yellow-600" />
              <span>Gestão de Usuários</span>
            </CardTitle>
            <CardDescription>
              Controle total sobre todos os usuários da sua rede
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Usuários ativos
                </span>
                <span className="text-sm font-medium text-yellow-600 bg-yellow-100 px-2 py-1 rounded-full">
                  {stats.totalAgents}
                </span>
              </div>
              <div className="flex space-x-2">
                <Button className="flex-1" onClick={() => router.push('/dashboard/broker/users')}>
                  <Eye className="h-4 w-4 mr-2" />
                  Gerenciar
                </Button>
                <Button variant="outline" onClick={() => router.push('/dashboard/broker/users?new=true')}>
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="border-yellow-200 dark:border-yellow-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5 text-yellow-600" />
            <span>Ações Rápidas</span>
          </CardTitle>
          <CardDescription>
            Acesso rápido às principais funcionalidades do Broker
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              variant="outline" 
              className="h-20 flex flex-col space-y-2 border-yellow-200 hover:bg-yellow-50"
              onClick={() => router.push('/dashboard/broker/analytics')}
            >
              <BarChart3 className="h-6 w-6 text-yellow-600" />
              <span>Analytics</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex flex-col space-y-2 border-yellow-200 hover:bg-yellow-50"
              onClick={() => router.push('/dashboard/broker/reports')}
            >
              <TrendingUp className="h-6 w-6 text-yellow-600" />
              <span>Relatórios</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex flex-col space-y-2 border-yellow-200 hover:bg-yellow-50"
              onClick={() => router.push('/dashboard/broker/billing')}
            >
              <Settings className="h-6 w-6 text-yellow-600" />
              <span>Billing</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}