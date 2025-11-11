'use client'

import React, { useState, useEffect } from 'react'
import { MessageCircle, User, Clock, CheckCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { getWebSocketClient } from '@/lib/websocket/client'
import { WebSocketEvents } from '@/lib/websocket/types'
import { cn } from '@/lib/utils'

interface MessageNotificationProps {
  agentId: string
  onMessageClick?: (message: WebSocketEvents['message:received']) => void
  className?: string
}

export function MessageNotification({ 
  agentId, 
  onMessageClick,
  className 
}: MessageNotificationProps) {
  const [recentMessages, setRecentMessages] = useState<WebSocketEvents['message:received'][]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const wsClient = getWebSocketClient()

  useEffect(() => {
    // Conectar ao agente
    wsClient.joinAgent(agentId)

    // Listener para mensagens recebidas
    const handleMessageReceived = (data: WebSocketEvents['message:received']) => {
      if (data.agentId === agentId) {
        setRecentMessages(prev => [data, ...prev.slice(0, 9)]) // Manter apenas as últimas 10
        setUnreadCount(prev => prev + 1)
      }
    }

    wsClient.onMessageReceived(handleMessageReceived)

    // Cleanup
    return () => {
      wsClient.leaveAgent(agentId)
    }
  }, [agentId, wsClient])

  const handleMessageClick = (message: WebSocketEvents['message:received']) => {
    setUnreadCount(prev => Math.max(0, prev - 1))
    onMessageClick?.(message)
  }

  const markAllAsRead = () => {
    setUnreadCount(0)
  }

  const formatPhoneNumber = (phone: string) => {
    // Remover @s.whatsapp.net se presente
    const cleanPhone = phone.replace('@s.whatsapp.net', '')
    // Formatar número brasileiro
    if (cleanPhone.length === 13 && cleanPhone.startsWith('55')) {
      return `+${cleanPhone.slice(0, 2)} (${cleanPhone.slice(2, 4)}) ${cleanPhone.slice(4, 9)}-${cleanPhone.slice(9)}`
    }
    return cleanPhone
  }

  const truncateMessage = (message: string, maxLength: number = 50) => {
    return message.length > maxLength ? `${message.substring(0, maxLength)}...` : message
  }

  return (
    <div className={cn("space-y-2", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <MessageCircle className="h-4 w-4 text-blue-500" />
          <span className="text-sm font-medium">Mensagens Recentes</span>
          {unreadCount > 0 && (
            <Badge variant="destructive" className="text-xs">
              {unreadCount}
            </Badge>
          )}
        </div>
        
        {unreadCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={markAllAsRead}
            className="text-xs h-6"
          >
            Marcar como lidas
          </Button>
        )}
      </div>

      {/* Lista de mensagens */}
      <div className="space-y-1">
        {recentMessages.length === 0 ? (
          <Card className="p-3">
            <CardContent className="p-0">
              <div className="text-center text-gray-500">
                <MessageCircle className="h-6 w-6 mx-auto mb-2 opacity-50" />
                <p className="text-xs">Nenhuma mensagem recente</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          recentMessages.map((message, index) => (
            <Card 
              key={`${message.messageId}-${index}`}
              className={cn(
                "p-2 cursor-pointer hover:bg-gray-50 transition-colors",
                index < unreadCount && "bg-blue-50 border-l-4 border-l-blue-500"
              )}
              onClick={() => handleMessageClick(message)}
            >
              <CardContent className="p-0">
                <div className="flex items-start space-x-2">
                  <div className="flex-shrink-0 mt-1">
                    <User className="h-3 w-3 text-gray-400" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-gray-900">
                        {formatPhoneNumber(message.from)}
                      </p>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-400">
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-xs text-gray-600 mt-1">
                      {truncateMessage(message.message)}
                    </p>
                    
                    {index < unreadCount && (
                      <div className="flex items-center mt-1">
                        <CheckCircle className="h-3 w-3 text-blue-500" />
                        <span className="text-xs text-blue-500 ml-1">Nova</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
