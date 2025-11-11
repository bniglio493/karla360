import { useState, useEffect, useCallback } from 'react'

// ============================================
// HOOK DE MONITORAMENTO DE SAÚDE DO WHATSAPP
// Sistema: Fokus360
// ============================================

interface WhatsAppHealth {
  ws_bot: {
    running: boolean
    healthy: boolean
    state?: string
    has_qr?: boolean
    last_error?: string
  }
  timestamp: string
  uptime: number
}

interface UseWhatsAppHealthOptions {
  checkInterval?: number // Intervalo em ms para verificação (padrão: 30s)
  autoRecover?: boolean  // Tentar recuperação automática (padrão: true)
  onHealthChange?: (health: WhatsAppHealth) => void
  onError?: (error: string) => void
}

interface UseWhatsAppHealthReturn {
  health: WhatsAppHealth | null
  isLoading: boolean
  error: string | null
  lastChecked: Date | null
  checkHealth: () => Promise<void>
  resetAuth: () => Promise<boolean>
  initBot: () => Promise<boolean>
  resetAndInit: () => Promise<boolean>
}

export function useWhatsAppHealth(options: UseWhatsAppHealthOptions = {}): UseWhatsAppHealthReturn {
  const {
    checkInterval = 30000, // 30 segundos
    autoRecover = true,
    onHealthChange,
    onError
  } = options

  const [health, setHealth] = useState<WhatsAppHealth | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastChecked, setLastChecked] = useState<Date | null>(null)

  // Função para verificar saúde
  const checkHealth = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/whatsapp/health', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const healthData: WhatsAppHealth = await response.json()
      
      setHealth(healthData)
      setLastChecked(new Date())
      
      // Callback para mudança de saúde
      onHealthChange?.(healthData)
      
      // Recuperação automática se habilitada
      if (autoRecover && !healthData.ws_bot.healthy && healthData.ws_bot.running) {
        console.log('[WhatsApp Health] Tentando recuperação automática...')
        await resetAndInit()
      }
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(errorMessage)
      onError?.(errorMessage)
      console.error('[WhatsApp Health] Erro ao verificar saúde:', err)
    } finally {
      setIsLoading(false)
    }
  }, [autoRecover, onHealthChange, onError])

  // Função para resetar autenticação
  const resetAuth = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/whatsapp/health', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action: 'reset_auth' })
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()
      
      if (result.success) {
        // Verificar saúde após reset
        setTimeout(checkHealth, 2000)
      }
      
      return result.success
    } catch (err) {
      console.error('[WhatsApp Health] Erro ao resetar autenticação:', err)
      return false
    }
  }, [checkHealth])

  // Função para inicializar bot
  const initBot = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/whatsapp/health', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action: 'init' })
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()
      
      if (result.success) {
        // Verificar saúde após inicialização
        setTimeout(checkHealth, 2000)
      }
      
      return result.success
    } catch (err) {
      console.error('[WhatsApp Health] Erro ao inicializar bot:', err)
      return false
    }
  }, [checkHealth])

  // Função para resetar e inicializar
  const resetAndInit = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/whatsapp/health', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action: 'reset_and_init' })
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()
      
      if (result.success) {
        // Verificar saúde após reset e inicialização
        setTimeout(checkHealth, 3000)
      }
      
      return result.success
    } catch (err) {
      console.error('[WhatsApp Health] Erro ao resetar e inicializar:', err)
      return false
    }
  }, [checkHealth])

  // Efeito para verificação periódica
  useEffect(() => {
    // Verificação inicial
    checkHealth()

    // Configurar intervalo
    const interval = setInterval(checkHealth, checkInterval)

    return () => {
      clearInterval(interval)
    }
  }, [checkHealth, checkInterval])

  return {
    health,
    isLoading,
    error,
    lastChecked,
    checkHealth,
    resetAuth,
    initBot,
    resetAndInit
  }
}

// Hook simplificado para apenas verificar se está saudável
export function useWhatsAppHealthy(checkInterval: number = 30000): boolean {
  const { health } = useWhatsAppHealth({ checkInterval })
  return health?.ws_bot.healthy ?? false
}

// Hook para obter status do QR code
export function useWhatsAppQR(checkInterval: number = 10000): boolean {
  const { health } = useWhatsAppHealth({ checkInterval })
  return health?.ws_bot.has_qr ?? false
}
