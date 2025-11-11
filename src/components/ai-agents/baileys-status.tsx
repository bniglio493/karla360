'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Wifi, 
  WifiOff, 
  QrCode, 
  Smartphone, 
  CheckCircle, 
  XCircle, 
  Loader2,
  RefreshCw,
  Settings
} from 'lucide-react'
import { useWhatsAppUnified } from '@/hooks/use-whatsapp-unified'

interface BaileysStatusProps {
  agentId: string
}

export function BaileysStatus({ agentId }: BaileysStatusProps) {
  const { status, isLoading } = useWhatsAppUnified(agentId, 'BAILEYS')
  const [isConnecting, setIsConnecting] = useState(false)
  const [showQRCode, setShowQRCode] = useState(false)

  const handleConnect = async () => {
    try {
      setIsConnecting(true)
      const response = await fetch('/api/baileys/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId })
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.qrCode) {
          setShowQRCode(true)
        }
      }
    } catch (error) {
      console.error('Erro ao conectar Baileys:', error)
    } finally {
      setIsConnecting(false)
    }
  }

  const handleDisconnect = async () => {
    try {
      await fetch('/api/baileys/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId })
      })
    } catch (error) {
      console.error('Erro ao desconectar Baileys:', error)
    }
  }

  const getStatusIcon = () => {
    if (isLoading) return <Loader2 className="h-4 w-4 animate-spin" />
    if (status?.isConnected) return <CheckCircle className="h-4 w-4 text-green-500" />
    if (status?.error) return <XCircle className="h-4 w-4 text-red-500" />
    return <WifiOff className="h-4 w-4 text-gray-400" />
  }

  const getStatusText = () => {
    if (isLoading) return 'Verificando...'
    if (status?.isConnected) return 'Conectado'
    if (status?.qrCode) return 'Aguardando QR Code'
    if (status?.error) return 'Erro de conexão'
    return 'Desconectado'
  }

  const getStatusColor = () => {
    if (isLoading) return 'bg-yellow-100 text-yellow-800'
    if (status?.isConnected) return 'bg-green-100 text-green-800'
    if (status?.error) return 'bg-red-100 text-red-800'
    return 'bg-gray-100 text-gray-800'
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            Baileys WhatsApp
          </CardTitle>
          <Badge className={getStatusColor()}>
            {getStatusIcon()}
            <span className="ml-1">{getStatusText()}</span>
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Status da Conexão */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {status?.isConnected ? (
              <Wifi className="h-4 w-4 text-green-500" />
            ) : (
              <WifiOff className="h-4 w-4 text-gray-400" />
            )}
            <span className="text-sm font-medium">
              {status?.isConnected ? 'Conectado' : 'Desconectado'}
            </span>
          </div>
          
          <div className="flex gap-2">
            {status?.isConnected ? (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleDisconnect}
                disabled={isConnecting}
              >
                <WifiOff className="h-4 w-4 mr-1" />
                Desconectar
              </Button>
            ) : (
              <Button 
                size="sm" 
                onClick={handleConnect}
                disabled={isConnecting}
              >
                {isConnecting ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Wifi className="h-4 w-4 mr-1" />
                )}
                Conectar
              </Button>
            )}
            
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Informações da Conexão */}
        {status?.isConnected && (
          <div className="bg-green-50 p-3 rounded-lg">
            <div className="text-sm text-green-800">
              <div className="font-medium">Conectado com sucesso!</div>
              {status.phoneNumber && (
                <div className="text-xs mt-1">
                  Número: {status.phoneNumber}
                </div>
              )}
              {status.lastSeen && (
                <div className="text-xs mt-1">
                  Última conexão: {status.lastSeen.toLocaleString()}
                </div>
              )}
            </div>
          </div>
        )}

        {/* QR Code */}
        {status?.qrCode && showQRCode && (
          <div className="bg-blue-50 p-4 rounded-lg text-center">
            <div className="text-sm font-medium text-blue-900 mb-2">
              Escaneie o QR Code com seu WhatsApp
            </div>
            <div className="bg-white p-4 rounded-lg inline-block">
              <div className="text-xs font-mono whitespace-pre-wrap">
                {status.qrCode}
              </div>
            </div>
            <div className="text-xs text-blue-700 mt-2">
              O QR Code expira em 60 segundos
            </div>
          </div>
        )}

        {/* Erro */}
        {status?.error && (
          <div className="bg-red-50 p-3 rounded-lg">
            <div className="text-sm text-red-800">
              <div className="font-medium">Erro de conexão</div>
              <div className="text-xs mt-1">{status.error}</div>
            </div>
          </div>
        )}

        {/* Estado de Conexão */}
        {status?.connectionState && (
          <div className="text-xs text-gray-500">
            Estado: {status.connectionState}
          </div>
        )}

        {/* Botão de Atualizar */}
        <div className="flex justify-end">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => window.location.reload()}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}