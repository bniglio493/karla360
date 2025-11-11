'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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

interface WhatsAppAgentConnectionProps {
  agentId: string
  agentName: string
  onStatusChange?: (status: WhatsAppAgentStatus) => void
}

export function WhatsAppAgentConnection({ 
  agentId, 
  agentName, 
  onStatusChange 
}: WhatsAppAgentConnectionProps) {
  const [status, setStatus] = useState<WhatsAppAgentStatus | null>(null)
  const [loading, setLoading] = useState(false)
  const [connecting, setConnecting] = useState(false)

  // Verificar status inicial
  useEffect(() => {
    checkStatus()
    
    // Verificar status a cada 5 segundos
    const interval = setInterval(checkStatus, 5000)
    return () => clearInterval(interval)
  }, [agentId])

  const checkStatus = async () => {
    try {
      const response = await fetch(`/api/whatsapp-agent/status?agentId=${agentId}`)
      const data = await response.json()
      
      if (response.ok) {
        setStatus(data.status)
        onStatusChange?.(data.status)
      }
    } catch (error) {
      console.error('Erro ao verificar status:', error)
    }
  }

  const connect = async () => {
    setConnecting(true)
    try {
      const response = await fetch('/api/whatsapp-agent/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId })
      })

      const data = await response.json()

      if (response.ok) {
        setStatus(data.status)
        onStatusChange?.(data.status)
        toast.success(`Agente ${agentName} conectado ao WhatsApp!`)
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
      const response = await fetch('/api/whatsapp-agent/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId })
      })

      const data = await response.json()

      if (response.ok) {
        setStatus(null)
        onStatusChange?.(null as any)
        toast.success(`Agente ${agentName} desconectado do WhatsApp`)
      } else {
        toast.error(data.error || 'Erro ao desconectar')
      }
    } catch (error) {
      toast.error('Erro ao desconectar agente')
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = () => {
    if (!status) return <AlertCircle className="h-4 w-4 text-gray-400" />
    
    switch (status.connectionState) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'connecting':
      case 'qr_pending':
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <XCircle className="h-4 w-4 text-gray-400" />
    }
  }

  const getStatusBadge = () => {
    if (!status) return <Badge variant="secondary">Desconectado</Badge>
    
    switch (status.connectionState) {
      case 'connected':
        return <Badge variant="default" className="bg-green-500">Conectado</Badge>
      case 'connecting':
        return <Badge variant="secondary" className="bg-blue-500">Conectando...</Badge>
      case 'qr_pending':
        return <Badge variant="secondary" className="bg-yellow-500">QR Code</Badge>
      case 'error':
        return <Badge variant="destructive">Erro</Badge>
      default:
        return <Badge variant="secondary">Desconectado</Badge>
    }
  }

  const getStatusText = () => {
    if (!status) return 'Agente não conectado ao WhatsApp'
    
    switch (status.connectionState) {
      case 'connected':
        return `Conectado - ${status.phoneNumber || 'Número não disponível'}`
      case 'connecting':
        return 'Conectando ao WhatsApp...'
      case 'qr_pending':
        return 'Escaneie o QR Code com seu WhatsApp'
      case 'error':
        return status.error || 'Erro de conexão'
      default:
        return 'Desconectado'
    }
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Smartphone className="h-5 w-5" />
            <CardTitle className="text-lg">WhatsApp</CardTitle>
          </div>
          {getStatusIcon()}
        </div>
        <CardDescription>
          {agentName} - {getStatusText()}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium">Status:</span>
            {getStatusBadge()}
          </div>
        </div>

        {status?.qrCode && (
          <div className="space-y-2">
            <div className="text-sm font-medium">QR Code para conectar:</div>
            <div className="bg-white p-4 rounded-lg border-2 border-dashed border-gray-300 text-center">
              <QrCode className="h-8 w-8 mx-auto mb-2 text-gray-400" />
              <p className="text-xs text-gray-500">
                QR Code gerado no terminal do servidor
              </p>
            </div>
          </div>
        )}

        {status?.phoneNumber && (
          <div className="text-sm text-gray-600">
            <strong>Número conectado:</strong> {status.phoneNumber}
          </div>
        )}

        {status?.lastActivity && (
          <div className="text-sm text-gray-600">
            <strong>Última atividade:</strong> {new Date(status.lastActivity).toLocaleString()}
          </div>
        )}

        <div className="flex space-x-2">
          {status?.isConnected ? (
            <Button 
              onClick={disconnect} 
              disabled={loading}
              variant="destructive"
              size="sm"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Desconectando...
                </>
              ) : (
                'Desconectar'
              )}
            </Button>
          ) : (
            <Button 
              onClick={connect} 
              disabled={connecting}
              size="sm"
            >
              {connecting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Conectando...
                </>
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
          >
            Atualizar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
