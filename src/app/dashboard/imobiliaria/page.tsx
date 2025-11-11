'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Building2, Users, BarChart3, TrendingUp, Settings, Plus, Eye, UserPlus } from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function ImobiliariaDashboard() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalGroups: 4,
    totalAgents: 24,
    totalDeals: 18,
    revenue: 890000
  })
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      if (!supabase) return
      
      try {
        const { data: { session } } = await supabase.auth.getSession()
        
        if (!session?.user) {
          router.push('/auth/signin')
          return
        }

        setUser(session.user)

        // Buscar métricas reais
        const { getImobiliariaDashboardMetrics } = await import('@/services/dashboard/get-imobiliaria-metrics')
        const metrics = await getImobiliariaDashboardMetrics({
          userId: session.user.id,
          supabase
        })

        setStats({
          totalGroups: metrics.totalGroups,
          totalAgents: metrics.totalAgents,
          totalDeals: metrics.totalDeals,
          revenue: metrics.revenue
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
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <span>Carregando dashboard...</span>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center space-x-3">
          <Building2 className="h-8 w-8 text-blue-600" />
          <span>Dashboard Imobiliária</span>
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Gerencie seus grupos de liderança e equipe de corretores
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="border-blue-200 dark:border-blue-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Grupos de Liderança
            </CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {stats.totalGroups}
            </div>
            <p className="text-xs text-muted-foreground">
              +1 este mês
            </p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 dark:border-blue-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Corretores
            </CardTitle>
            <UserPlus className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {stats.totalAgents}
            </div>
            <p className="text-xs text-muted-foreground">
              +3 este mês
            </p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 dark:border-blue-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Deals Fechados
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {stats.totalDeals}
            </div>
            <p className="text-xs text-muted-foreground">
              +18% vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 dark:border-blue-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Receita Mensal
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              € {(stats.revenue / 1000).toFixed(0)}K
            </div>
            <p className="text-xs text-muted-foreground">
              +12% vs mês anterior
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="border-blue-200 dark:border-blue-700">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <span>Grupos de Liderança</span>
            </CardTitle>
            <CardDescription>
              Gerencie os grupos de liderança da sua imobiliária
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Grupos ativos
                </span>
                <span className="text-sm font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                  {stats.totalGroups}
                </span>
              </div>
              <div className="flex space-x-2">
                <Button className="flex-1" onClick={() => router.push('/dashboard/imobiliaria/groups')}>
                  <Eye className="h-4 w-4 mr-2" />
                  Ver Todos
                </Button>
                <Button variant="outline" onClick={() => router.push('/dashboard/imobiliaria/groups?new=true')}>
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Grupo
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 dark:border-blue-700">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <UserPlus className="h-5 w-5 text-blue-600" />
              <span>Gestão de Corretores</span>
            </CardTitle>
            <CardDescription>
              Cadastre e gerencie todos os corretores da imobiliária
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Corretores ativos
                </span>
                <span className="text-sm font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                  {stats.totalAgents}
                </span>
              </div>
              <div className="flex space-x-2">
                <Button className="flex-1" onClick={() => router.push('/dashboard/imobiliaria/users')}>
                  <Eye className="h-4 w-4 mr-2" />
                  Gerenciar
                </Button>
                <Button variant="outline" onClick={() => router.push('/dashboard/imobiliaria/users?new=true')}>
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="border-blue-200 dark:border-blue-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5 text-blue-600" />
            <span>Ações Rápidas</span>
          </CardTitle>
          <CardDescription>
            Acesso rápido às principais funcionalidades da Imobiliária
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              variant="outline" 
              className="h-20 flex flex-col space-y-2 border-blue-200 hover:bg-blue-50"
              onClick={() => router.push('/dashboard/imobiliaria/analytics')}
            >
              <BarChart3 className="h-6 w-6 text-blue-600" />
              <span>Analytics</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex flex-col space-y-2 border-blue-200 hover:bg-blue-50"
              onClick={() => router.push('/dashboard/imobiliaria/reports')}
            >
              <TrendingUp className="h-6 w-6 text-blue-600" />
              <span>Relatórios</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex flex-col space-y-2 border-blue-200 hover:bg-blue-50"
              onClick={() => router.push('/dashboard/imobiliaria/billing')}
            >
              <Settings className="h-6 w-6 text-blue-600" />
              <span>Billing</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}