'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Activity, MessageCircle, Users, Wifi, WifiOff } from 'lucide-react'
import { getWebSocketClient } from '@/lib/websocket/client'
import { WebSocketEvents } from '@/lib/websocket/types'
import { cn } from '@/lib/utils'

interface RealtimeDashboardProps {
  organizationId: string
  className?: string
}

export function RealtimeDashboard({ 
  organizationId, 
  className 
}: RealtimeDashboardProps) {
  const [metrics, setMetrics] = useState({
    totalMessages: 0,
    connectedAgents: 0,
    activeConversations: 0,
    lastUpdate: new Date()
  })
  
  const [isConnected, setIsConnected] = useState(false)
  const [recentActivity, setRecentActivity] = useState<WebSocketEvents['message:received'][]>([])
  const wsClient = getWebSocketClient()

  useEffect(() => {
    // Conectar à organização
    wsClient.joinOrganization(organizationId)

    // Verificar conexão
    const checkConnection = () => {
      setIsConnected(wsClient.isSocketConnected())
    }

    checkConnection()
    const interval = setInterval(checkConnection, 5000)

    // Listeners para métricas
    const handleMetricsUpdate = (data: WebSocketEvents['dashboard:metrics_update']) => {
      setMetrics({
        totalMessages: data.totalMessages,
        connectedAgents: data.connectedAgents,
        activeConversations: data.activeConversations,
        lastUpdate: data.timestamp
      })
    }

    const handleMessageReceived = (data: WebSocketEvents['message:received']) => {
      setRecentActivity(prev => [data, ...prev.slice(0, 9)]) // Manter apenas as últimas 10
      setMetrics(prev => ({
        ...prev,
        totalMessages: prev.totalMessages + 1,
        lastUpdate: new Date()
      }))
    }

    // Registrar listeners
    wsClient.onDashboardMetrics(handleMetricsUpdate)
    wsClient.onMessageReceived(handleMessageReceived)

    // Cleanup
    return () => {
      clearInterval(interval)
    }
  }, [organizationId, wsClient])

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString()
  }

  const formatPhoneNumber = (phone: string) => {
    const cleanPhone = phone.replace('@s.whatsapp.net', '')
    if (cleanPhone.length === 13 && cleanPhone.startsWith('55')) {
      return `+${cleanPhone.slice(0, 2)} (${cleanPhone.slice(2, 4)}) ${cleanPhone.slice(4, 9)}-${cleanPhone.slice(9)}`
    }
    return cleanPhone
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Status de Conexão */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2 text-sm">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span>Status da Conexão</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-center space-x-2">
            {isConnected ? (
              <Wifi className="h-4 w-4 text-green-500" />
            ) : (
              <WifiOff className="h-4 w-4 text-red-500" />
            )}
            <span className="text-sm">
              {isConnected ? 'Conectado em tempo real' : 'Desconectado'}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <MessageCircle className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{metrics.totalMessages}</p>
                <p className="text-xs text-gray-500">Mensagens</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{metrics.connectedAgents}</p>
                <p className="text-xs text-gray-500">Agentes Ativos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">{metrics.activeConversations}</p>
                <p className="text-xs text-gray-500">Conversas Ativas</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Atividade Recente */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Atividade Recente</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {recentActivity.length === 0 ? (
            <div className="text-center text-gray-500 py-4">
              <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Nenhuma atividade recente</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentActivity.map((activity, index) => (
                <div key={`${activity.messageId}-${index}`} className="flex items-center space-x-3 p-2 rounded hover:bg-gray-50">
                  <div className="flex-shrink-0">
                    <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">
                      Mensagem de <span className="font-medium">{formatPhoneNumber(activity.from)}</span>
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {activity.message}
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <span className="text-xs text-gray-400">
                      {formatTime(activity.timestamp)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Última Atualização */}
      <div className="text-center">
        <p className="text-xs text-gray-400">
          Última atualização: {formatTime(metrics.lastUpdate)}
        </p>
      </div>
    </div>
  )
}
