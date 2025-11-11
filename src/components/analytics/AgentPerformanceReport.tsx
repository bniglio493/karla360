'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Bot, 
  MessageCircle, 
  Clock, 
  TrendingUp, 
  TrendingDown,
  Star,
  Target,
  Zap,
  Download,
  Calendar,
  BarChart3
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface AgentPerformance {
  agentId: string
  agentName: string
  totalMessages: number
  messagesReceived: number
  messagesSent: number
  averageResponseTime: number
  uptime: number
  satisfactionScore: number
  resolutionRate: number
  activeConversations: number
  peakHours: Array<{ hour: number; count: number }>
  messageTypes: {
    text: number
    image: number
    audio: number
    video: number
    document: number
  }
  performance: {
    excellent: number
    good: number
    average: number
    poor: number
  }
}

interface AgentPerformanceReportProps {
  organizationId?: string
  agentId?: string
  dateRange?: 'today' | 'week' | 'month' | 'year'
  className?: string
}

export function AgentPerformanceReport({ 
  organizationId, 
  agentId,
  dateRange = 'week',
  className 
}: AgentPerformanceReportProps) {
  const [agents, setAgents] = useState<AgentPerformance[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAgent, setSelectedAgent] = useState<string | null>(agentId || null)
  const [selectedDateRange, setSelectedDateRange] = useState(dateRange)

  const fetchAgentPerformance = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        organizationId,
        dateRange: selectedDateRange
      })
      
      if (selectedAgent) {
        params.append('agentId', selectedAgent)
      }

      const response = await fetch(`/api/analytics/agent-performance?${params}`)
      const data = await response.json()
      
      if (response.ok) {
        setAgents(data.agents)
      } else {
        console.error('Erro ao buscar performance dos agentes:', data.error)
      }
    } catch (error) {
      console.error('Erro ao buscar performance dos agentes:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAgentPerformance()
  }, [organizationId, selectedAgent, selectedDateRange])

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

  const getPerformanceBadge = (score: number) => {
    if (score >= 90) {
      return <Badge variant="default" className="bg-green-500">Excelente</Badge>
    } else if (score >= 75) {
      return <Badge variant="default" className="bg-blue-500">Bom</Badge>
    } else if (score >= 60) {
      return <Badge variant="secondary">Regular</Badge>
    } else {
      return <Badge variant="destructive">Precisa Melhorar</Badge>
    }
  }

  const getSatisfactionIcon = (score: number) => {
    if (score >= 4.5) {
      return <Star className="h-4 w-4 text-yellow-500 fill-current" />
    } else if (score >= 3.5) {
      return <Star className="h-4 w-4 text-blue-500 fill-current" />
    } else if (score >= 2.5) {
      return <Star className="h-4 w-4 text-gray-500 fill-current" />
    } else {
      return <Star className="h-4 w-4 text-red-500 fill-current" />
    }
  }

  if (loading) {
    return (
      <div className={cn("space-y-6", className)}>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <BarChart3 className="h-8 w-8 animate-pulse mx-auto mb-4 text-blue-500" />
            <p className="text-gray-500">Carregando relatório de performance...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Relatório de Performance dos Agentes</h2>
          <p className="text-gray-600">Análise detalhada de performance e eficiência</p>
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
          
          <Button variant="outline" size="sm" onClick={fetchAgentPerformance}>
            <BarChart3 className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
          
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Filtro de Agente */}
      {!agentId && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium">Filtrar por Agente:</span>
              <select
                value={selectedAgent || ''}
                onChange={(e) => setSelectedAgent(e.target.value || null)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="">Todos os Agentes</option>
                {agents.map((agent) => (
                  <option key={agent.agentId} value={agent.agentId}>
                    {agent.agentName}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de Agentes */}
      <div className="space-y-4">
        {agents.map((agent) => (
          <Card key={agent.agentId} className="overflow-hidden">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Bot className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{agent.agentName}</CardTitle>
                    <p className="text-sm text-gray-500">
                      ID: {agent.agentId.slice(0, 8)}...
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  {getPerformanceBadge(agent.satisfactionScore)}
                  <div className="flex items-center mt-1">
                    {getSatisfactionIcon(agent.satisfactionScore)}
                    <span className="text-sm text-gray-600 ml-1">
                      {agent.satisfactionScore.toFixed(1)}/5.0
                    </span>
                  </div>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="pt-0">
              {/* Métricas Principais */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <MessageCircle className="h-5 w-5 text-blue-500" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatNumber(agent.totalMessages)}
                  </p>
                  <p className="text-xs text-gray-500">Total Mensagens</p>
                  <div className="flex items-center justify-center mt-1">
                    <span className="text-xs text-gray-400">
                      {agent.messagesReceived} recebidas • {agent.messagesSent} enviadas
                    </span>
                  </div>
                </div>

                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Clock className="h-5 w-5 text-green-500" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatTime(agent.averageResponseTime)}
                  </p>
                  <p className="text-xs text-gray-500">Tempo Médio</p>
                  <div className="mt-1">
                    <Badge variant="outline" className="text-xs">
                      {agent.averageResponseTime < 5 ? 'Excelente' : 
                       agent.averageResponseTime < 30 ? 'Bom' : 'Pode melhorar'}
                    </Badge>
                  </div>
                </div>

                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Target className="h-5 w-5 text-purple-500" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {agent.resolutionRate.toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-500">Taxa de Resolução</p>
                  <div className="mt-1">
                    <Badge variant="outline" className="text-xs">
                      {agent.resolutionRate >= 80 ? 'Alta' : 
                       agent.resolutionRate >= 60 ? 'Média' : 'Baixa'}
                    </Badge>
                  </div>
                </div>

                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Zap className="h-5 w-5 text-orange-500" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {agent.uptime.toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-500">Uptime</p>
                  <div className="mt-1">
                    <Badge variant="outline" className="text-xs">
                      {agent.uptime >= 95 ? 'Excelente' : 
                       agent.uptime >= 90 ? 'Bom' : 'Precisa melhorar'}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Gráficos e Análises Detalhadas */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Horários de Pico */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Horários de Pico</h4>
                  <div className="space-y-2">
                    {agent.peakHours.slice(0, 8).map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">
                          {item.hour.toString().padStart(2, '0')}:00
                        </span>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-500 h-2 rounded-full" 
                              style={{ 
                                width: `${(item.count / Math.max(...agent.peakHours.map(h => h.count))) * 100}%` 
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
                </div>

                {/* Distribuição de Performance */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Distribuição de Performance</h4>
                  <div className="space-y-2">
                    {Object.entries(agent.performance).map(([level, count]) => (
                      <div key={level} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 capitalize">
                          {level === 'excellent' ? 'Excelente' :
                           level === 'good' ? 'Bom' :
                           level === 'average' ? 'Regular' : 'Ruim'}
                        </span>
                        <div className="flex items-center space-x-2">
                          <div className="w-20 bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${
                                level === 'excellent' ? 'bg-green-500' :
                                level === 'good' ? 'bg-blue-500' :
                                level === 'average' ? 'bg-yellow-500' : 'bg-red-500'
                              }`}
                              style={{ 
                                width: `${(count / agent.totalMessages) * 100}%` 
                              }}
                            />
                          </div>
                          <span className="text-sm font-medium w-8 text-right">
                            {count}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tipos de Mensagem */}
              <div className="mt-6">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Tipos de Mensagem Processados</h4>
                <div className="grid grid-cols-5 gap-4">
                  {Object.entries(agent.messageTypes).map(([type, count]) => (
                    <div key={type} className="text-center">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <span className="text-lg">
                          {type === 'text' ? '💬' : 
                           type === 'image' ? '🖼️' : 
                           type === 'audio' ? '🎵' : 
                           type === 'video' ? '🎥' : '📄'}
                        </span>
                      </div>
                      <p className="text-xs font-medium capitalize">{type}</p>
                      <p className="text-lg font-bold text-gray-900">
                        {formatNumber(count)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {((count / agent.totalMessages) * 100).toFixed(1)}%
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {agents.length === 0 && (
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-gray-500">
              <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Nenhum agente encontrado para o período selecionado</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
