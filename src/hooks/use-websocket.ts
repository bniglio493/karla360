'use client'

import { useState, useEffect, useRef } from 'react'
import { getWebSocketClient } from '@/lib/websocket/client'
import { WebSocketEvents, NotificationData } from '@/lib/websocket/types'

export function useWebSocket(userId: string, organizationId: string) {
  const [isConnected, setIsConnected] = useState(false)
  const [notifications, setNotifications] = useState<NotificationData[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const wsClient = useRef(getWebSocketClient())

  useEffect(() => {
    // Só conectar se temos os IDs necessários
    if (!userId || !organizationId) {
      return
    }

    const client = wsClient.current

    // Conectar
    client.joinOrganization(organizationId)
    client.subscribeNotifications(userId)

    // Verificar conexão
    const checkConnection = () => {
      setIsConnected(client.isSocketConnected())
    }

    checkConnection()
    const interval = setInterval(checkConnection, 5000)

    // Listeners
    const handleConnect = () => setIsConnected(true)
    const handleDisconnect = () => setIsConnected(false)

    const handleNewNotification = (notification: NotificationData) => {
      setNotifications(prev => [notification, ...prev])
      if (!notification.read) {
        setUnreadCount(prev => prev + 1)
      }
    }

    // Registrar listeners
    client.onNewNotification(handleNewNotification)

    // Cleanup
    return () => {
      clearInterval(interval)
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

  return {
    isConnected,
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearAll,
    wsClient: wsClient.current
  }
}

export function useWhatsAppAgent(agentId: string) {
  const [status, setStatus] = useState<'connected' | 'disconnected' | 'connecting' | 'qr_pending' | 'error'>('disconnected')
  const [phoneNumber, setPhoneNumber] = useState<string>('')
  const [qrCode, setQrCode] = useState<string>('')
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const wsClient = useRef(getWebSocketClient())

  useEffect(() => {
    const client = wsClient.current

    // Conectar ao agente
    client.joinAgent(agentId)

    // Listeners
    const handleStatusUpdate = (data: WebSocketEvents['status:update']) => {
      if (data.agentId === agentId) {
        setStatus(data.status)
        setLastUpdate(data.timestamp)
      }
    }

    const handleConnected = (data: WebSocketEvents['whatsapp:connected']) => {
      if (data.agentId === agentId) {
        setStatus('connected')
        setPhoneNumber(data.phoneNumber)
        setLastUpdate(data.timestamp)
      }
    }

    const handleDisconnected = (data: WebSocketEvents['whatsapp:disconnected']) => {
      if (data.agentId === agentId) {
        setStatus('disconnected')
        setPhoneNumber('')
        setLastUpdate(data.timestamp)
      }
    }

    const handleQRGenerated = (data: WebSocketEvents['whatsapp:qr_generated']) => {
      if (data.agentId === agentId) {
        setStatus('qr_pending')
        setQrCode(data.qrCode)
        setLastUpdate(data.timestamp)
      }
    }

    const handleError = (data: WebSocketEvents['whatsapp:error']) => {
      if (data.agentId === agentId) {
        setStatus('error')
        setLastUpdate(data.timestamp)
      }
    }

    // Registrar listeners
    client.onStatusUpdate(handleStatusUpdate)
    client.onWhatsAppConnected(handleConnected)
    client.onWhatsAppDisconnected(handleDisconnected)
    client.onQRGenerated(handleQRGenerated)
    client.onWhatsAppError(handleError)

    // Cleanup
    return () => {
      client.leaveAgent(agentId)
    }
  }, [agentId])

  return {
    status,
    phoneNumber,
    qrCode,
    lastUpdate,
    isConnected: status === 'connected',
    wsClient: wsClient.current
  }
}

export function useWhatsAppMessages(agentId: string) {
  const [messages, setMessages] = useState<WebSocketEvents['message:received'][]>([])
  const [sentMessages, setSentMessages] = useState<WebSocketEvents['message:sent'][]>([])
  const wsClient = useRef(getWebSocketClient())

  useEffect(() => {
    const client = wsClient.current

    // Conectar ao agente
    client.joinAgent(agentId)

    // Listeners
    const handleMessageReceived = (data: WebSocketEvents['message:received']) => {
      if (data.agentId === agentId) {
        setMessages(prev => [data, ...prev.slice(0, 49)]) // Manter apenas as últimas 50
      }
    }

    const handleMessageSent = (data: WebSocketEvents['message:sent']) => {
      if (data.agentId === agentId) {
        setSentMessages(prev => [data, ...prev.slice(0, 49)]) // Manter apenas as últimas 50
      }
    }

    // Registrar listeners
    client.onMessageReceived(handleMessageReceived)
    client.onMessageSent(handleMessageSent)

    // Cleanup
    return () => {
      client.leaveAgent(agentId)
    }
  }, [agentId])

  return {
    messages,
    sentMessages,
    allMessages: [...messages, ...sentMessages].sort((a, b) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    ),
    wsClient: wsClient.current
  }
}
