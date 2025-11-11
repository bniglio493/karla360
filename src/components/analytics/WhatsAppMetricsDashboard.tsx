'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  MessageCircle, 
  Users, 
  Clock, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Download,
  RefreshCw,
  BarChart3,
  PieChart
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface WhatsAppMetrics {
  totalMessages: number
  messagesToday: number
  messagesThisWeek: number
  messagesThisMonth: number
  averageResponseTime: number
  totalContacts: number
  activeConversations: number
  connectedAgents: number
  messagesByHour: Array<{ hour: number; count: number }>
  messagesByDay: Array<{ day: string; count: number }>
  topAgents: Array<{ agentId: string; agentName: string; messageCount: number }>
  messageTypes: {
    text: number
    image: number
    audio: number
    video: number
    document: number
  }
}

interface WhatsAppMetricsDashboardProps {
  organizationId?: string
  dateRange?: 'today' | 'week' | 'month' | 'year'
  className?: string
}

export function WhatsAppMetricsDashboard({ 
  organizationId, 
  dateRange = 'week',
  className 
}: WhatsAppMetricsDashboardProps) {
  const [metrics, setMetrics] = useState<WhatsAppMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedDateRange, setSelectedDateRange] = useState(dateRange)

  const fetchMetrics = async () => {
    if (!organizationId) {
      console.log('OrganizationId não fornecido, usando dados mock')
      setMetrics({
        totalMessages: 1250,
        messagesToday: 45,
        messagesThisWeek: 320,
        messagesThisMonth: 1250,
        averageResponseTime: 2.3,
        responseRate: 94.5,
        messageTypes: {
          text: 1100,
          image: 120,
          audio: 25,
          video: 3,
          document: 2
        }
      })
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/analytics/whatsapp-metrics?organizationId=${organizationId}&dateRange=${selectedDateRange}`)
      const data = await response.json()
      
      if (response.ok) {
        setMetrics(data.metrics)
      } else {
        console.error('Erro ao buscar métricas:', data.error)
      }
    } catch (error) {
      console.error('Erro ao buscar métricas:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMetrics()
  }, [organizationId, selectedDateRange])

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M'
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K'
    }
    return num.toString()
  }

  const formatTime = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes}m`
    } else if (minutes < 1440) {
      return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
    } else {
      return `${Math.floor(minutes / 1440)}d ${Math.floor((minutes % 1440) / 60)}h`
    }
  }

  const getTrendIcon = (current: number, previous: number) => {
    if (current > previous) {
      return <TrendingUp className="h-4 w-4 text-green-500" />
    } else if (current < previous) {
      return <TrendingDown className="h-4 w-4 text-red-500" />
    }
    return <div className="h-4 w-4" />
  }

  const getTrendColor = (current: number, previous: number) => {
    if (current > previous) {
      return 'text-green-600'
    } else if (current < previous) {
      return 'text-red-600'
    }
    return 'text-gray-600'
  }

  if (loading) {
    return (
      <div className={cn("space-y-6", className)}>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-500" />
            <p className="text-gray-500">Carregando métricas...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!metrics) {
    return (
      <div className={cn("space-y-6", className)}>
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-gray-500">
              <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Nenhuma métrica disponível</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Métricas WhatsApp</h2>
          <p className="text-gray-600">Análise de performance e engajamento</p>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Filtro de período */}
          <div className="flex space-x-1">
            {[
              { key: 'today', label: 'Hoje' },
              { key: 'week', label: 'Semana' },
              { key: 'month', label: 'Mês' },
              { key: 'year', label: 'Ano' }
            ].map((period) => (
              <Button
                key={period.key}
                variant={selectedDateRange === period.key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedDateRange(period.key as any)}
              >
                {period.label}
              </Button>
            ))}
          </div>
          
          <Button variant="outline" size="sm" onClick={fetchMetrics}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
          
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Métricas Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total de Mensagens</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatNumber(metrics.totalMessages)}
                </p>
              </div>
              <MessageCircle className="h-8 w-8 text-blue-500" />
            </div>
            <div className="mt-2 flex items-center">
              {getTrendIcon(metrics.messagesToday, 0)}
              <span className={cn("text-sm ml-1", getTrendColor(metrics.messagesToday, 0))}>
                {metrics.messagesToday} hoje
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tempo Médio de Resposta</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatTime(metrics.averageResponseTime)}
                </p>
              </div>
              <Clock className="h-8 w-8 text-green-500" />
            </div>
            <div className="mt-2">
              <Badge variant="secondary" className="text-xs">
                {metrics.averageResponseTime < 5 ? 'Excelente' : 
                 metrics.averageResponseTime < 30 ? 'Bom' : 'Pode melhorar'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Contatos Ativos</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatNumber(metrics.totalContacts)}
                </p>
              </div>
              <Users className="h-8 w-8 text-purple-500" />
            </div>
            <div className="mt-2">
              <p className="text-sm text-gray-500">
                {metrics.activeConversations} conversas ativas
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Agentes Conectados</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.connectedAgents}
                </p>
              </div>
              <Users className="h-8 w-8 text-orange-500" />
            </div>
            <div className="mt-2">
              <Badge variant="default" className="text-xs">
                {metrics.connectedAgents > 0 ? 'Online' : 'Offline'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos e Análises */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mensagens por Hora */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Mensagens por Hora</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {metrics.messagesByHour.slice(0, 12).map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    {item.hour.toString().padStart(2, '0')}:00
                  </span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full" 
                        style={{ 
                          width: `${(item.count / Math.max(...metrics.messagesByHour.map(h => h.count))) * 100}%` 
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium w-8 text-right">
                      {item.count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Agentes */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top Agentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {metrics.topAgents.map((agent, index) => (
                <div key={agent.agentId} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold text-blue-600">
                        {index + 1}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{agent.agentName}</p>
                      <p className="text-xs text-gray-500">
                        {agent.agentId.slice(0, 8)}...
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">
                    {formatNumber(agent.messageCount)} msgs
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tipos de Mensagem */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Distribuição por Tipo de Mensagem</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(metrics.messageTypes).map(([type, count]) => (
              <div key={type} className="text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-2xl">
                    {type === 'text' ? '💬' : 
                     type === 'image' ? '🖼️' : 
                     type === 'audio' ? '🎵' : 
                     type === 'video' ? '🎥' : '📄'}
                  </span>
                </div>
                <p className="text-sm font-medium capitalize">{type}</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatNumber(count)}
                </p>
                <p className="text-xs text-gray-500">
                  {((count / metrics.totalMessages) * 100).toFixed(1)}%
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
