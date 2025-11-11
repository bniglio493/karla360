/**
 * RealtimeIndicators - Real-time status indicators and notifications
 * Provides visual feedback for real-time updates and system status
 */

import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Wifi, 
  WifiOff, 
  Bell, 
  BellOff, 
  Activity, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  Bot, 
  User, 
  MessageSquare, 
  TrendingUp, 
  TrendingDown,
  Zap,
  Brain,
  Target,
  Timer,
  X,
  RefreshCw
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRealtimeConversations } from '@/hooks/conversation/use-realtime-conversations'
import { useConversationManagement } from '@/hooks/conversation/use-conversation-management'
import { useAgentRouting } from '@/hooks/conversation/use-agent-routing'

interface RealtimeIndicatorsProps {
  organizationId?: string
  className?: string
}

export function RealtimeIndicators({ organizationId, className }: RealtimeIndicatorsProps) {
  const [showNotifications, setShowNotifications] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  // Hooks
  const {
    isConnected,
    lastUpdate: realtimeLastUpdate,
    notifications,
    clearNotifications,
    removeNotification
  } = useRealtimeConversations(organizationId)

  const {
    stats,
    loading: statsLoading
  } = useConversationManagement(organizationId)

  const {
    availableAgents,
    agentWorkloads,
    loading: agentsLoading
  } = useAgentRouting(organizationId)

  // Update last update time
  useEffect(() => {
    if (realtimeLastUpdate) {
      setLastUpdate(realtimeLastUpdate)
    }
  }, [realtimeLastUpdate])

  // Get connection status
  const getConnectionStatus = () => {
    if (isConnected) {
      return {
        icon: <Wifi className="h-4 w-4 text-green-500" />,
        text: 'Conectado',
        color: 'text-green-500',
        bgColor: 'bg-green-50'
      }
    } else {
      return {
        icon: <WifiOff className="h-4 w-4 text-red-500" />,
        text: 'Desconectado',
        color: 'text-red-500',
        bgColor: 'bg-red-50'
      }
    }
  }

  // Get system health
  const getSystemHealth = () => {
    const totalAgents = availableAgents.length
    const activeAgents = availableAgents.filter(agent => agent.is_available).length
    const overloadedAgents = agentWorkloads.filter(workload => workload.status === 'overloaded').length

    if (overloadedAgents > totalAgents * 0.5) {
      return {
        status: 'critical',
        icon: <AlertCircle className="h-4 w-4 text-red-500" />,
        text: 'Sistema Sobrecarregado',
        color: 'text-red-500',
        bgColor: 'bg-red-50'
      }
    } else if (activeAgents < totalAgents * 0.3) {
      return {
        status: 'warning',
        icon: <Clock className="h-4 w-4 text-yellow-500" />,
        text: 'Poucos Agentes Ativos',
        color: 'text-yellow-500',
        bgColor: 'bg-yellow-50'
      }
    } else {
      return {
        status: 'healthy',
        icon: <CheckCircle className="h-4 w-4 text-green-500" />,
        text: 'Sistema Saudável',
        color: 'text-green-500',
        bgColor: 'bg-green-50'
      }
    }
  }

  // Get performance trend
  const getPerformanceTrend = () => {
    if (!stats) return null

    const total = stats.total
    const aiHandling = stats.ai_handling
    const humanHandling = stats.human_handling
    const escalated = stats.escalated

    const aiPercentage = total > 0 ? (aiHandling / total) * 100 : 0
    const escalationRate = total > 0 ? (escalated / total) * 100 : 0

    if (escalationRate > 20) {
      return {
        trend: 'down',
        icon: <TrendingDown className="h-4 w-4 text-red-500" />,
        text: 'Alta Taxa de Escalação',
        color: 'text-red-500'
      }
    } else if (aiPercentage > 80) {
      return {
        trend: 'up',
        icon: <TrendingUp className="h-4 w-4 text-green-500" />,
        text: 'IA Bem Utilizada',
        color: 'text-green-500'
      }
    } else {
      return {
        trend: 'stable',
        icon: <Activity className="h-4 w-4 text-blue-500" />,
        text: 'Performance Estável',
        color: 'text-blue-500'
      }
    }
  }

  // Format time ago
  const formatTimeAgo = (date: Date) => {
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) {
      return `${diffInSeconds}s atrás`
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60)
      return `${minutes}m atrás`
    } else {
      const hours = Math.floor(diffInSeconds / 3600)
      return `${hours}h atrás`
    }
  }

  const connectionStatus = getConnectionStatus()
  const systemHealth = getSystemHealth()
  const performanceTrend = getPerformanceTrend()

  return (
    <div className={cn("flex items-center gap-4", className)}>
      {/* Connection Status */}
      <div className={cn(
        "flex items-center gap-2 px-3 py-1 rounded-full text-sm",
        connectionStatus.bgColor
      )}>
        {connectionStatus.icon}
        <span className={connectionStatus.color}>
          {connectionStatus.text}
        </span>
      </div>

      {/* System Health */}
      <div className={cn(
        "flex items-center gap-2 px-3 py-1 rounded-full text-sm",
        systemHealth.bgColor
      )}>
        {systemHealth.icon}
        <span className={systemHealth.color}>
          {systemHealth.text}
        </span>
      </div>

      {/* Performance Trend */}
      {performanceTrend && (
        <div className="flex items-center gap-2 px-3 py-1 rounded-full text-sm bg-gray-50">
          {performanceTrend.icon}
          <span className={performanceTrend.color}>
            {performanceTrend.text}
          </span>
        </div>
      )}

      {/* Last Update */}
      {lastUpdate && (
        <div className="flex items-center gap-2 px-3 py-1 rounded-full text-sm bg-gray-50">
          <Clock className="h-4 w-4 text-gray-500" />
          <span className="text-gray-600">
            Atualizado {formatTimeAgo(lastUpdate)}
          </span>
        </div>
      )}

      {/* Notifications */}
      <div className="relative">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative"
        >
          {notifications.length > 0 ? (
            <Bell className="h-4 w-4 text-blue-500" />
          ) : (
            <BellOff className="h-4 w-4 text-gray-400" />
          )}
          {notifications.length > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs"
            >
              {notifications.length}
            </Badge>
          )}
        </Button>

        {/* Notifications Dropdown */}
        {showNotifications && (
          <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Notificações</h3>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearNotifications}
                    className="text-xs"
                  >
                    Limpar todas
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowNotifications(false)}
                    className="h-6 w-6 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  <BellOff className="h-8 w-8 mx-auto mb-2" />
                  <p>Nenhuma notificação</p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="p-3 border-b border-gray-100 hover:bg-gray-50"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-1">
                        {notification.type === 'conversation_status' && (
                          <MessageSquare className="h-4 w-4 text-blue-500" />
                        )}
                        {notification.type === 'new_message' && (
                          <MessageSquare className="h-4 w-4 text-green-500" />
                        )}
                        {notification.type === 'transfer' && (
                          <Bot className="h-4 w-4 text-purple-500" />
                        )}
                        {notification.type === 'error' && (
                          <AlertCircle className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatTimeAgo(notification.timestamp)}
                        </p>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeNotification(notification.id)}
                        className="h-6 w-6 p-0"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Stats Summary */}
      {stats && (
        <div className="flex items-center gap-4 px-3 py-1 rounded-full text-sm bg-gray-50">
          <div className="flex items-center gap-1">
            <MessageSquare className="h-4 w-4 text-blue-500" />
            <span className="text-gray-600">{stats.total}</span>
          </div>
          <div className="flex items-center gap-1">
            <Bot className="h-4 w-4 text-blue-500" />
            <span className="text-gray-600">{stats.ai_handling}</span>
          </div>
          <div className="flex items-center gap-1">
            <User className="h-4 w-4 text-green-500" />
            <span className="text-gray-600">{stats.human_handling}</span>
          </div>
          <div className="flex items-center gap-1">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <span className="text-gray-600">{stats.escalated}</span>
          </div>
        </div>
      )}

      {/* Refresh Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => window.location.reload()}
        className="h-8 w-8 p-0"
      >
        <RefreshCw className="h-4 w-4" />
      </Button>
    </div>
  )
}

