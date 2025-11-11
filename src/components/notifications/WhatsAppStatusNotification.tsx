'use client'

import React, { useState, useEffect } from 'react'
import { CheckCircle, XCircle, AlertCircle, Wifi, WifiOff, QrCode } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { getWebSocketClient } from '@/lib/websocket/client'
import { WebSocketEvents } from '@/lib/websocket/types'
import { cn } from '@/lib/utils'

interface WhatsAppStatusNotificationProps {
  agentId: string
  agentName?: string
  className?: string
}

export function WhatsAppStatusNotification({ 
  agentId, 
  agentName,
  className 
}: WhatsAppStatusNotificationProps) {
  const [status, setStatus] = useState<'connected' | 'disconnected' | 'connecting' | 'qr_pending' | 'error'>('disconnected')
  const [phoneNumber, setPhoneNumber] = useState<string>('')
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const wsClient = getWebSocketClient()

  useEffect(() => {
    // Conectar ao agente
    wsClient.joinAgent(agentId)

    // Listeners para eventos de status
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
    wsClient.onStatusUpdate(handleStatusUpdate)
    wsClient.onWhatsAppConnected(handleConnected)
    wsClient.onWhatsAppDisconnected(handleDisconnected)
    wsClient.onQRGenerated(handleQRGenerated)
    wsClient.onWhatsAppError(handleError)

    // Cleanup
    return () => {
      wsClient.leaveAgent(agentId)
    }
  }, [agentId, wsClient])

  const getStatusIcon = () => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'disconnected':
        return <WifiOff className="h-4 w-4 text-gray-400" />
      case 'connecting':
        return <Wifi className="h-4 w-4 text-blue-500 animate-pulse" />
      case 'qr_pending':
        return <QrCode className="h-4 w-4 text-yellow-500" />
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-400" />
    }
  }

  const getStatusBadge = () => {
    switch (status) {
      case 'connected':
        return <Badge variant="default" className="bg-green-500">Conectado</Badge>
      case 'disconnected':
        return <Badge variant="secondary">Desconectado</Badge>
      case 'connecting':
        return <Badge variant="secondary" className="bg-blue-500">Conectando...</Badge>
      case 'qr_pending':
        return <Badge variant="secondary" className="bg-yellow-500">QR Code</Badge>
      case 'error':
        return <Badge variant="destructive">Erro</Badge>
      default:
        return <Badge variant="outline">Desconhecido</Badge>
    }
  }

  const getStatusText = () => {
    switch (status) {
      case 'connected':
        return phoneNumber ? `Conectado (${phoneNumber})` : 'Conectado'
      case 'disconnected':
        return 'Desconectado'
      case 'connecting':
        return 'Conectando...'
      case 'qr_pending':
        return 'Aguardando QR Code'
      case 'error':
        return 'Erro de conexão'
      default:
        return 'Status desconhecido'
    }
  }

  return (
    <Card className={cn("p-3", className)}>
      <CardContent className="p-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getStatusIcon()}
            <div>
              <p className="text-sm font-medium">
                {agentName || `Agente ${agentId.slice(0, 8)}...`}
              </p>
              <p className="text-xs text-gray-500">
                {getStatusText()}
              </p>
            </div>
          </div>
          
          <div className="text-right">
            {getStatusBadge()}
            <p className="text-xs text-gray-400 mt-1">
              {lastUpdate.toLocaleTimeString()}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
