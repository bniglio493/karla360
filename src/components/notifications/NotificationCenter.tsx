'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Bell, X, Check, AlertCircle, MessageCircle, Wifi, WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
// import { ScrollArea } from '@/components/ui/scroll-area'
import { getWebSocketClient } from '@/lib/websocket/client'
import { NotificationData } from '@/lib/websocket/types'
import { cn } from '@/lib/utils'

interface NotificationCenterProps {
  userId: string
  organizationId: string
  className?: string
}

export function NotificationCenter({ 
  userId, 
  organizationId, 
  className 
}: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<NotificationData[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const wsClient = useRef(getWebSocketClient())

  useEffect(() => {
    const client = wsClient.current

    // Conectar ao WebSocket
    client.joinOrganization(organizationId)
    client.subscribeNotifications(userId)

    // Listener para novas notificações
    const handleNewNotification = (notification: NotificationData) => {
      setNotifications(prev => [notification, ...prev])
      if (!notification.read) {
        setUnreadCount(prev => prev + 1)
      }
    }

    client.onNewNotification(handleNewNotification)

    // Cleanup
    return () => {
      client.unsubscribeNotifications(userId)
    }
  }, [userId, organizationId])

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId 
          ? { ...notif, read: true }
          : notif
      )
    )
    setUnreadCount(prev => Math.max(0, prev - 1))
    wsClient.current.markNotificationAsRead(notificationId)
  }

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    )
    setUnreadCount(0)
    notifications.forEach(notif => {
      if (!notif.read) {
        wsClient.current.markNotificationAsRead(notif.id)
      }
    })
  }

  const clearAll = () => {
    setNotifications([])
    setUnreadCount(0)
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'message':
        return <MessageCircle className="h-4 w-4 text-blue-500" />
      case 'connection':
        return <Wifi className="h-4 w-4 text-green-500" />
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case 'success':
        return <Check className="h-4 w-4 text-green-500" />
      default:
        return <Bell className="h-4 w-4 text-gray-500" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 border-red-200 text-red-800'
      case 'high':
        return 'bg-orange-100 border-orange-200 text-orange-800'
      case 'medium':
        return 'bg-blue-100 border-blue-200 text-blue-800'
      case 'low':
        return 'bg-gray-100 border-gray-200 text-gray-800'
      default:
        return 'bg-gray-100 border-gray-200 text-gray-800'
    }
  }

  return (
    <div className={cn("relative", className)}>
      {/* Botão de notificação */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
      </Button>

      {/* Dropdown de notificações */}
      {isOpen && (
        <Card className="absolute right-0 top-12 w-80 z-50 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Notificações</CardTitle>
              <div className="flex space-x-1">
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={markAllAsRead}
                    className="text-xs h-6"
                  >
                    Marcar todas como lidas
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAll}
                  className="text-xs h-6"
                >
                  Limpar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="h-6 w-6 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="p-0">
            <div className="h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Nenhuma notificação</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={cn(
                        "p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors",
                        !notification.read && "bg-blue-50 border-l-4 border-l-blue-500"
                      )}
                      onClick={() => markAsRead(notification.id)}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 mt-0.5">
                          {getNotificationIcon(notification.type)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-900">
                              {notification.title}
                            </p>
                            <Badge 
                              variant="outline" 
                              className={cn("text-xs", getPriorityColor(notification.priority))}
                            >
                              {notification.priority}
                            </Badge>
                          </div>
                          
                          <p className="text-sm text-gray-600 mt-1">
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center justify-between mt-2">
                            <p className="text-xs text-gray-400">
                              {new Date(notification.timestamp).toLocaleString()}
                            </p>
                            
                            {notification.agentId && (
                              <Badge variant="secondary" className="text-xs">
                                Agente: {notification.agentId.slice(0, 8)}...
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
