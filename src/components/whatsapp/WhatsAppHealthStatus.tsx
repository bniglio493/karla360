import React from 'react'
import { useWhatsAppHealth } from '@/hooks/useWhatsAppHealth'

// ============================================
// COMPONENTE DE STATUS DE SAÚDE DO WHATSAPP
// Sistema: Fokus360
// ============================================

interface WhatsAppHealthStatusProps {
  showDetails?: boolean
  onRecover?: () => void
  className?: string
}

export function WhatsAppHealthStatus({ 
  showDetails = false, 
  onRecover,
  className = '' 
}: WhatsAppHealthStatusProps) {
  const { 
    health, 
    isLoading, 
    error, 
    lastChecked, 
    resetAuth, 
    initBot, 
    resetAndInit 
  } = useWhatsAppHealth({
    checkInterval: 30000,
    autoRecover: true,
    onError: (error) => {
      console.error('[WhatsApp Health] Erro:', error)
    }
  })

  // Função para executar recuperação
  const handleRecover = async () => {
    const success = await resetAndInit()
    if (success) {
      onRecover?.()
    }
  }

  // Determinar status visual
  const getStatusInfo = () => {
    if (isLoading) {
      return {
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-100',
        icon: '⏳',
        text: 'Verificando...',
        description: 'Verificando status do WhatsApp'
      }
    }

    if (error) {
      return {
        color: 'text-red-600',
        bgColor: 'bg-red-100',
        icon: '❌',
        text: 'Erro',
        description: `Erro: ${error}`
      }
    }

    if (!health?.ws_bot.running) {
      return {
        color: 'text-red-600',
        bgColor: 'bg-red-100',
        icon: '🔴',
        text: 'Offline',
        description: 'ws-bot não está rodando'
      }
    }

    if (!health.ws_bot.healthy) {
      const state = health.ws_bot.state || 'unknown'
      const lastError = health.ws_bot.last_error || 'Estado desconhecido'
      
      return {
        color: 'text-orange-600',
        bgColor: 'bg-orange-100',
        icon: '⚠️',
        text: 'Problemas',
        description: `${state}: ${lastError}`
      }
    }

    if (health.ws_bot.state === 'connecting') {
      return {
        color: 'text-blue-600',
        bgColor: 'bg-blue-100',
        icon: '🔄',
        text: 'Conectando',
        description: 'WhatsApp está conectando...'
      }
    }

    if (health.ws_bot.state === 'open') {
      const qrStatus = health.ws_bot.has_qr ? ' (QR disponível)' : ''
      return {
        color: 'text-green-600',
        bgColor: 'bg-green-100',
        icon: '✅',
        text: 'Conectado',
        description: `WhatsApp conectado${qrStatus}`
      }
    }

    return {
      color: 'text-gray-600',
      bgColor: 'bg-gray-100',
      icon: '❓',
      text: 'Desconhecido',
      description: 'Status desconhecido'
    }
  }

  const statusInfo = getStatusInfo()

  return (
    <div className={`whatsapp-health-status ${className}`}>
      {/* Status Principal */}
      <div className={`flex items-center space-x-3 p-3 rounded-lg ${statusInfo.bgColor}`}>
        <div className="text-2xl">{statusInfo.icon}</div>
        <div className="flex-1">
          <div className={`font-medium ${statusInfo.color}`}>
            WhatsApp {statusInfo.text}
          </div>
          <div className="text-sm text-gray-600">
            {statusInfo.description}
          </div>
        </div>
        
        {/* Botão de Recuperação */}
        {!health?.ws_bot.healthy && health?.ws_bot.running && (
          <button
            onClick={handleRecover}
            disabled={isLoading}
            className="px-3 py-1 text-xs bg-orange-500 text-white rounded hover:bg-orange-600 disabled:opacity-50"
          >
            {isLoading ? 'Recuperando...' : 'Recuperar'}
          </button>
        )}
      </div>

      {/* Detalhes Expandidos */}
      {showDetails && health && (
        <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="font-medium">Estado:</span> {health.ws_bot.state || 'N/A'}
            </div>
            <div>
              <span className="font-medium">QR Code:</span> {health.ws_bot.has_qr ? 'Disponível' : 'Não disponível'}
            </div>
            <div>
              <span className="font-medium">Rodando:</span> {health.ws_bot.running ? 'Sim' : 'Não'}
            </div>
            <div>
              <span className="font-medium">Saudável:</span> {health.ws_bot.healthy ? 'Sim' : 'Não'}
            </div>
          </div>
          
          {health.ws_bot.last_error && (
            <div className="mt-2">
              <span className="font-medium">Último erro:</span> {health.ws_bot.last_error}
            </div>
          )}
          
          {lastChecked && (
            <div className="mt-2 text-xs text-gray-500">
              Última verificação: {lastChecked.toLocaleTimeString()}
            </div>
          )}
        </div>
      )}

      {/* Ações de Debug (apenas em desenvolvimento) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mt-2 flex space-x-2">
          <button
            onClick={resetAuth}
            disabled={isLoading}
            className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600 disabled:opacity-50"
          >
            Reset Auth
          </button>
          <button
            onClick={initBot}
            disabled={isLoading}
            className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600 disabled:opacity-50"
          >
            Init Bot
          </button>
          <button
            onClick={resetAndInit}
            disabled={isLoading}
            className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600 disabled:opacity-50"
          >
            Reset + Init
          </button>
        </div>
      )}
    </div>
  )
}

// Componente compacto para uso em headers/barras
export function WhatsAppHealthBadge({ className = '' }: { className?: string }) {
  const { health, isLoading } = useWhatsAppHealth({ checkInterval: 30000 })

  const getBadgeInfo = () => {
    if (isLoading) {
      return { color: 'bg-yellow-500', text: '⏳' }
    }
    
    if (!health?.ws_bot.running) {
      return { color: 'bg-red-500', text: '🔴' }
    }
    
    if (!health.ws_bot.healthy) {
      return { color: 'bg-orange-500', text: '⚠️' }
    }
    
    return { color: 'bg-green-500', text: '✅' }
  }

  const badgeInfo = getBadgeInfo()

  return (
    <div className={`whatsapp-health-badge ${className}`}>
      <div className={`w-3 h-3 rounded-full ${badgeInfo.color} flex items-center justify-center text-xs`}>
        {badgeInfo.text}
      </div>
    </div>
  )
}
