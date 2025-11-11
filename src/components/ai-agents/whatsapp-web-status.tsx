'use client'

import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Wifi, 
  WifiOff, 
  MessageCircle, 
  Loader2,
  RefreshCw
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface WhatsAppWebStatusProps {
  agentId: string
  agentName: string
  className?: string
}

interface WhatsAppStatus {
  isConnected: boolean
  qrCode?: string
  phoneNumber?: string
  error?: string
  connectionState?: string
}

export function WhatsAppWebStatus({ 
  agentId, 
  agentName, 
  className 
}: WhatsAppWebStatusProps) {
  const [status, setStatus] = useState<WhatsAppStatus | null>(null)
  const [loading, setLoading] = useState(false)

  const checkStatus = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/whatsapp/status`)
      const data = await response.json()
      
      if (data.success) {
        setStatus({
          isConnected: data.data.connected,
          connectionState: data.data.state,
          phoneNumber: data.data.phoneNumber,
          error: data.data.lastError
        })
      } else {
        setStatus({
          isConnected: false,
          connectionState: 'disconnected',
          error: data.data?.lastError || 'Erro desconhecido'
        })
      }
    } catch (error) {
      console.error('Erro ao verificar status:', error)
      setStatus({
        isConnected: false,
        connectionState: 'error',
        error: 'Erro de conexão'
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkStatus()
    // Check status every 30 seconds
    const interval = setInterval(checkStatus, 30000)
    return () => clearInterval(interval)
  }, [agentId])

  if (!status) {
    return (
      <div className={cn("flex items-center space-x-2", className)}>
        <Loader2 className="h-3 w-3 animate-spin" />
        <span className="text-xs text-gray-500">Verificando...</span>
      </div>
    )
  }

  const getStatusInfo = () => {
    if (status.isConnected) {
      return {
        icon: <Wifi className="h-3 w-3 text-green-500" />,
        badge: <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">Conectado</Badge>,
        phone: status.phoneNumber
      }
    } else if (status.error) {
      return {
        icon: <WifiOff className="h-3 w-3 text-red-500" />,
        badge: <Badge variant="destructive" className="text-xs">Erro</Badge>,
        phone: null
      }
    } else if (status.connectionState === 'qr_pending') {
      return {
        icon: <MessageCircle className="h-3 w-3 text-yellow-500" />,
        badge: <Badge variant="outline" className="text-xs text-yellow-600">QR Code</Badge>,
        phone: null
      }
    } else {
      return {
        icon: <MessageCircle className="h-3 w-3 text-gray-500" />,
        badge: <Badge variant="outline" className="text-xs text-gray-600">Desconectado</Badge>,
        phone: null
      }
    }
  }

  const statusInfo = getStatusInfo()

  return (
    <div className={cn("flex items-center space-x-2", className)}>
      {statusInfo.icon}
      {statusInfo.badge}
      {statusInfo.phone && (
        <span className="text-xs text-gray-500">
          {statusInfo.phone}
        </span>
      )}
      
      <Button
        variant="ghost"
        size="sm"
        className="h-4 w-4 p-0"
        onClick={checkStatus}
        disabled={loading}
      >
        <RefreshCw className={cn("h-3 w-3", loading && "animate-spin")} />
      </Button>
    </div>
  )
}


