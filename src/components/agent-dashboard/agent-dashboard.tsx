/**
 * AgentDashboard - AI Agent control panel
 * Provides real-time monitoring and control for AI agents
 */

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Bot, 
  Activity, 
  Users, 
  MessageSquare, 
  Clock, 
  TrendingUp, 
  TrendingDown,
  AlertCircle,
  CheckCircle,
  XCircle,
  Play,
  Pause,
  Settings,
  BarChart3,
  Zap,
  Brain,
  Target,
  Timer,
  Wifi,
  WifiOff
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAgentRouting } from '@/hooks/conversation/use-agent-routing'
import { useConversationManagement } from '@/hooks/conversation/use-conversation-management'
import { useRealtimeConversations } from '@/hooks/conversation/use-realtime-conversations'
import { AgentAvailability, AgentWorkload, AgentPerformance } from '@/types/agent-routing'
import { ConversationStats } from '@/types/conversation'

interface AgentDashboardProps {
  organizationId?: string
  selectedAgentId?: string
  onAgentSelect?: (agentId: string) => void
  className?: string
}

export function AgentDashboard({ 
  organizationId, 
  selectedAgentId, 
  onAgentSelect,
  className 
}: AgentDashboardProps) {
  const [selectedTimeRange, setSelectedTimeRange] = useState<'hour' | 'day' | 'week' | 'month'>('day')
  const [showDetails, setShowDetails] = useState(false)

  // Hooks
  const {
    availableAgents,
    agentWorkloads,
    agentPerformance,
    loading,
    error,
    findActiveAgent,
    updateAgentProcessingStatus,
    fetchAvailableAgents,
    fetchAgentWorkloads,
    fetchAgentPerformance,
    getAgentStatus
  } = useAgentRouting(organizationId)

  const {
    stats,
    fetchStats
  } = useConversationManagement(organizationId)

  const {
    isConnected,
    notifications
  } = useRealtimeConversations(organizationId)

  // Load data on mount
  useEffect(() => {
    if (organizationId) {
      fetchAvailableAgents()
      fetchAgentWorkloads()
      fetchAgentPerformance(selectedTimeRange)
      fetchStats()
    }
  }, [organizationId, selectedTimeRange, fetchAvailableAgents, fetchAgentWorkloads, fetchAgentPerformance, fetchStats])

  // Get agent status
  const getAgentStatusInfo = (agentId: string) => {
    return getAgentStatus(agentId)
  }

  // Get performance metrics for agent
  const getAgentPerformanceMetrics = (agentId: string) => {
    return agentPerformance.find(p => p.agent_id === agentId)
  }

  // Get workload for agent
  const getAgentWorkload = (agentId: string) => {
    return agentWorkloads.find(w => w.agent_id === agentId)
  }

  // Format performance trend
  const formatTrend = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />
      default:
        return <div className="h-4 w-4" />
    }
  }

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'idle':
        return 'text-green-500'
      case 'busy':
        return 'text-yellow-500'
      case 'overloaded':
        return 'text-red-500'
      case 'offline':
        return 'text-gray-500'
      default:
        return 'text-gray-500'
    }
  }

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'idle':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'busy':
        return <Clock className="h-4 w-4 text-yellow-500" />
      case 'overloaded':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case 'offline':
        return <XCircle className="h-4 w-4 text-gray-500" />
      default:
        return <XCircle className="h-4 w-4 text-gray-500" />
    }
  }

  // Handle agent toggle
  const handleAgentToggle = async (agentId: string, isProcessing: boolean) => {
    try {
      await updateAgentProcessingStatus(agentId, isProcessing)
    } catch (error) {
      console.error('Error toggling agent status:', error)
    }
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Painel de Agentes IA</h2>
          <p className="text-gray-600">Monitoramento e controle em tempo real</p>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Connection Status */}
          <div className="flex items-center gap-2">
            {isConnected ? (
              <Wifi className="h-5 w-5 text-green-500" />
            ) : (
              <WifiOff className="h-5 w-5 text-red-500" />
            )}
            <span className="text-sm text-gray-600">
              {isConnected ? 'Conectado' : 'Desconectado'}
            </span>
          </div>

          {/* Notifications */}
          {notifications.length > 0 && (
            <Badge variant="destructive">
              {notifications.length} notificações
            </Badge>
          )}

          {/* Time Range Selector */}
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value as any)}
            className="text-sm border border-gray-300 rounded px-3 py-1"
          >
            <option value="hour">Última hora</option>
            <option value="day">Hoje</option>
            <option value="week">Esta semana</option>
            <option value="month">Este mês</option>
          </select>
        </div>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total de Conversas</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <MessageSquare className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">IA Atendendo</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.ai_handling}</p>
                </div>
                <Bot className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Humano Atendendo</p>
                  <p className="text-2xl font-bold text-green-600">{stats.human_handling}</p>
                </div>
                <Users className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Escaladas</p>
                  <p className="text-2xl font-bold text-red-600">{stats.escalated}</p>
                </div>
                <AlertCircle className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Agents List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="col-span-full text-center py-12 text-red-500">
            <XCircle className="h-8 w-8 mx-auto mb-2" />
            Erro ao carregar agentes
          </div>
        ) : availableAgents.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            <Bot className="h-8 w-8 mx-auto mb-2" />
            Nenhum agente disponível
          </div>
        ) : (
          availableAgents.map((agent) => {
            const status = getAgentStatusInfo(agent.agent_id)
            const performance = getAgentPerformanceMetrics(agent.agent_id)
            const workload = getAgentWorkload(agent.agent_id)
            
            return (
              <Card 
                key={agent.agent_id}
                className={cn(
                  "transition-all duration-200 hover:shadow-lg",
                  selectedAgentId === agent.agent_id && "ring-2 ring-blue-500"
                )}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <Bot className="h-5 w-5 text-blue-600" />
                        </div>
                        {status && (
                          <div className="absolute -bottom-1 -right-1">
                            {getStatusIcon(status.is_online ? 'online' : 'offline')}
                          </div>
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-lg">Agente IA</CardTitle>
                        <p className="text-sm text-gray-600">ID: {agent.agent_id}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onAgentSelect?.(agent.agent_id)}
                        className="h-8 w-8 p-0"
                      >
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Status */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Status</span>
                    <div className="flex items-center gap-2">
                      {status && (
                        <>
                          <span className={cn("text-sm font-medium", getStatusColor(status.is_online ? 'idle' : 'offline'))}>
                            {status.is_online ? 
                              (status.current_conversations >= status.max_conversations ? 'Sobrecarregado' :
                               status.current_conversations > 0 ? 'Ocupado' : 'Disponível') :
                              'Offline'}
                          </span>
                          {getStatusIcon(status.is_online ? 'online' : 'offline')}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Workload */}
                  {workload && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-600">Carga de Trabalho</span>
                        <span className="text-sm text-gray-900">
                          {workload.active_conversations}/{agent.max_conversations}
                        </span>
                      </div>
                      <Progress 
                        value={(workload.active_conversations / agent.max_conversations) * 100}
                        className="h-2"
                      />
                    </div>
                  )}

                  {/* Performance Metrics */}
                  {performance && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-600">Performance</span>
                        <div className="flex items-center gap-1">
                          <span className="text-sm text-gray-900">
                            {Math.round(performance.metrics.success_rate * 100)}%
                          </span>
                          {formatTrend(performance.trends.messages_processed_trend)}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Mensagens</span>
                          <span className="font-medium">{performance.metrics.messages_processed}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Tempo médio</span>
                          <span className="font-medium">{performance.metrics.average_response_time_ms}ms</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Escalação</span>
                          <span className="font-medium">
                            {Math.round(performance.metrics.escalation_rate * 100)}%
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Satisfação</span>
                          <span className="font-medium">{performance.metrics.customer_satisfaction}/5</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                    <Button
                      variant={status?.is_processing ? "destructive" : "default"}
                      size="sm"
                      onClick={() => handleAgentToggle(agent.agent_id, !status?.is_processing)}
                      className="flex-1"
                      disabled={!status?.is_online}
                    >
                      {status?.is_processing ? (
                        <>
                          <Pause className="h-4 w-4 mr-2" />
                          Pausar
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-2" />
                          Ativar
                        </>
                      )}
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowDetails(!showDetails)}
                      className="px-3"
                    >
                      <BarChart3 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      {/* Detailed View */}
      {showDetails && selectedAgentId && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              Detalhes do Agente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Performance Chart Placeholder */}
              <div className="col-span-2">
                <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                    <p>Gráfico de Performance</p>
                    <p className="text-sm">(Implementar com biblioteca de gráficos)</p>
                  </div>
                </div>
              </div>

              {/* Agent Details */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Configurações</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Modelo IA</span>
                      <span className="font-medium">GPT-4</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tempo de Resposta</span>
                      <span className="font-medium">5s</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Limite de Conversas</span>
                      <span className="font-medium">10</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Última Atividade</h4>
                  <div className="text-sm text-gray-600">
                    {getAgentStatusInfo(selectedAgentId)?.last_activity && 
                      new Date(getAgentStatusInfo(selectedAgentId)!.last_activity).toLocaleString()
                    }
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
