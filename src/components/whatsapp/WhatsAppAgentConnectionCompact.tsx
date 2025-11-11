'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Loader2, Smartphone, QrCode, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { toast } from 'react-hot-toast'

interface WhatsAppAgentStatus {
  isConnected: boolean
  qrCode?: string
  phoneNumber?: string
  agentId: string
  agentName?: string
  connectionState: 'disconnected' | 'connecting' | 'connected' | 'qr_pending' | 'error'
  lastActivity?: string
  error?: string
}

interface WhatsAppAgentConnectionCompactProps {
  agentId: string
  agentName: string
  onStatusChange?: (status: WhatsAppAgentStatus) => void
}

export function WhatsAppAgentConnectionCompact({ 
  agentId, 
  agentName, 
  onStatusChange 
}: WhatsAppAgentConnectionCompactProps) {
  const [status, setStatus] = useState<WhatsAppAgentStatus | null>(null)
  const [loading, setLoading] = useState(false)
  const [connecting, setConnecting] = useState(false)

  // Verificar status inicial
  useEffect(() => {
    checkStatus()
    
    // Verificar status a cada 10 segundos (mais frequente no inbox)
    const interval = setInterval(checkStatus, 10000)
    return () => clearInterval(interval)
  }, [agentId])

  const checkStatus = async () => {
    try {
      const response = await fetch(`/api/whatsapp/status`)
      const data = await response.json()
      
      if (data.success) {
        const statusData = {
          isConnected: data.data.connected,
          connectionState: data.data.state,
          phoneNumber: data.data.phoneNumber,
          agentId,
          agentName,
          error: data.data.lastError
        }
        setStatus(statusData)
        onStatusChange?.(statusData)
      } else {
        const statusData = {
          isConnected: false,
          connectionState: 'disconnected' as const,
          agentId,
          agentName,
          error: data.data?.lastError || 'Erro desconhecido'
        }
        setStatus(statusData)
        onStatusChange?.(statusData)
      }
    } catch (error) {
      console.error('Erro ao verificar status:', error)
      const statusData = {
        isConnected: false,
        connectionState: 'error' as const,
        agentId,
        agentName,
        error: 'Erro de conexão'
      }
      setStatus(statusData)
      onStatusChange?.(statusData)
    }
  }

  const connect = async () => {
    setConnecting(true)
    try {
      const response = await fetch('/api/test/whatsapp-agent-connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId })
      })

      const data = await response.json()

      if (response.ok && data.success) {
        const statusData = {
          isConnected: data.status === 'connected',
          connectionState: data.status,
          phoneNumber: data.phoneNumber,
          agentId,
          agentName,
          qrCode: data.qrCode
        }
        setStatus(statusData)
        onStatusChange?.(statusData)
        toast.success(`Agente ${agentName} conectado!`)
      } else {
        toast.error(data.error || 'Erro ao conectar')
      }
    } catch (error) {
      toast.error('Erro ao conectar agente')
    } finally {
      setConnecting(false)
    }
  }

  const disconnect = async () => {
    setLoading(true)
    try {
      // Para desconectar, vamos resetar o WS-Bot
      const response = await fetch('http://localhost:8080/reset-auth', {
        method: 'POST'
      })

      if (response.ok) {
        const statusData = {
          isConnected: false,
          connectionState: 'disconnected' as const,
          agentId,
          agentName,
          error: undefined
        }
        setStatus(statusData)
        onStatusChange?.(statusData)
        toast.success(`Agente ${agentName} desconectado`)
      } else {
        toast.error('Erro ao desconectar')
      }
    } catch (error) {
      toast.error('Erro ao desconectar agente')
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = () => {
    if (!status) return <AlertCircle className="h-3 w-3 text-gray-400" />
    
    switch (status.connectionState) {
      case 'connected':
        return <CheckCircle className="h-3 w-3 text-green-500" />
      case 'connecting':
      case 'qr_pending':
        return <Loader2 className="h-3 w-3 text-blue-500 animate-spin" />
      case 'error':
        return <XCircle className="h-3 w-3 text-red-500" />
      default:
        return <XCircle className="h-3 w-3 text-gray-400" />
    }
  }

  const getStatusBadge = () => {
    if (!status) return <Badge variant="secondary" className="text-xs">Desconectado</Badge>
    
    switch (status.connectionState) {
      case 'connected':
        return <Badge variant="default" className="text-xs bg-green-500">Conectado</Badge>
      case 'connecting':
        return <Badge variant="secondary" className="text-xs bg-blue-500">Conectando...</Badge>
      case 'qr_pending':
        return <Badge variant="secondary" className="text-xs bg-yellow-500">QR Code</Badge>
      case 'error':
        return <Badge variant="destructive" className="text-xs">Erro</Badge>
      default:
        return <Badge variant="secondary" className="text-xs">Desconectado</Badge>
    }
  }

  const getStatusText = () => {
    if (!status) return 'Desconectado'
    
    switch (status.connectionState) {
      case 'connected':
        return status.phoneNumber || 'Conectado'
      case 'connecting':
        return 'Conectando...'
      case 'qr_pending':
        return 'QR Code'
      case 'error':
        return 'Erro'
      default:
        return 'Desconectado'
    }
  }

  return (
    <div className="space-y-1">
      {/* Status compacto */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center space-x-1">
          {getStatusIcon()}
          <span className="text-gray-600 dark:text-gray-400">{agentName}</span>
        </div>
        {getStatusBadge()}
      </div>

      {/* Controles compactos */}
      <div className="flex space-x-1">
        {status?.isConnected ? (
          <Button 
            onClick={disconnect} 
            disabled={loading}
            variant="destructive"
            size="sm"
            className="h-6 text-xs px-2"
          >
            {loading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              'Desconectar'
            )}
          </Button>
        ) : (
          <Button 
            onClick={connect} 
            disabled={connecting}
            size="sm"
            className="h-6 text-xs px-2"
          >
            {connecting ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              'Conectar'
            )}
          </Button>
        )}
        
        <Button 
          onClick={checkStatus} 
          disabled={loading || connecting}
          variant="outline"
          size="sm"
          className="h-6 text-xs px-2"
        >
          Atualizar
        </Button>
      </div>

      {/* Informações adicionais */}
      {status?.phoneNumber && (
        <div className="text-xs text-gray-500">
          📱 {status.phoneNumber}
        </div>
      )}

      {status?.qrCode && (
        <div className="text-xs text-yellow-600">
          📱 QR Code gerado no terminal
        </div>
      )}
    </div>
  )
}
