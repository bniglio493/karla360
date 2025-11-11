/**
 * Calendar Stats Component
 * 
 * Componente para exibir estatísticas do calendário
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CalendarStats } from '@/lib/supabase/calendar'
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  TrendingUp,
  Users,
  AlertCircle
} from 'lucide-react'

interface CalendarStatsProps {
  stats: CalendarStats | null
  loading?: boolean
}

export function CalendarStatsComponent({ stats, loading }: CalendarStatsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-full"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="text-center py-8 text-gray-500">
        <AlertCircle className="h-8 w-8 mx-auto mb-2" />
        <p>Não foi possível carregar as estatísticas</p>
      </div>
    )
  }

  const statsCards = [
    {
      title: 'Total de Eventos',
      value: stats.total_events,
      icon: Calendar,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      description: 'Todos os eventos'
    },
    {
      title: 'Próximos Eventos',
      value: stats.upcoming_events,
      icon: Clock,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      description: 'Eventos agendados'
    },
    {
      title: 'Concluídos',
      value: stats.completed_events,
      icon: CheckCircle,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      description: 'Eventos finalizados'
    },
    {
      title: 'Cancelados',
      value: stats.cancelled_events,
      icon: XCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      description: 'Eventos cancelados'
    }
  ]

  const periodStats = [
    {
      title: 'Hoje',
      value: stats.events_today,
      icon: Clock,
      color: 'text-orange-600'
    },
    {
      title: 'Esta Semana',
      value: stats.events_this_week,
      icon: TrendingUp,
      color: 'text-blue-600'
    },
    {
      title: 'Este Mês',
      value: stats.events_this_month,
      icon: Calendar,
      color: 'text-green-600'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((stat, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${stat.color}`}>
                {stat.value}
              </div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Period Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="h-5 w-5" />
            <span>Eventos por Período</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {periodStats.map((stat, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center space-x-3">
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  <span className="font-medium">{stat.title}</span>
                </div>
                <Badge variant="secondary" className={`${stat.color} bg-opacity-10`}>
                  {stat.value}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>Insights Rápidos</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.total_events > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Taxa de conclusão</span>
                <Badge variant="outline">
                  {Math.round((stats.completed_events / stats.total_events) * 100)}%
                </Badge>
              </div>
            )}
            
            {stats.total_events > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Taxa de cancelamento</span>
                <Badge variant="outline">
                  {Math.round((stats.cancelled_events / stats.total_events) * 100)}%
                </Badge>
              </div>
            )}
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Eventos pendentes</span>
              <Badge variant="outline" className="text-yellow-600">
                {stats.upcoming_events}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
