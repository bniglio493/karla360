import { NextRequest, NextResponse } from 'next/server'

// ============================================
// API DE VERIFICAÇÃO DE SAÚDE DO WHATSAPP
// Sistema: Fokus360
// ============================================

const WS_BOT_URL = process.env.WS_BOT_URL || 'http://localhost:8080'

interface HealthStatus {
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

// Função para verificar se o ws-bot está rodando
async function checkWsBotRunning(): Promise<boolean> {
  try {
    const response = await fetch(`${WS_BOT_URL}/status`, {
      method: 'GET',
      timeout: 5000
    })
    return response.ok
  } catch {
    return false
  }
}

// Função para obter status detalhado do ws-bot
async function getWsBotStatus(): Promise<any> {
  try {
    const response = await fetch(`${WS_BOT_URL}/status`, {
      method: 'GET',
      timeout: 5000
    })
    
    if (response.ok) {
      return await response.json()
    }
    return null
  } catch {
    return null
  }
}

// Função para verificar se o estado é saudável
function isHealthyState(state: string): boolean {
  return state === 'open' || state === 'connecting'
}

// Função para resetar autenticação
async function resetAuth(): Promise<boolean> {
  try {
    const response = await fetch(`${WS_BOT_URL}/reset-auth`, {
      method: 'POST',
      timeout: 10000
    })
    
    if (response.ok) {
      const result = await response.json()
      return result.ok === true
    }
    return false
  } catch {
    return false
  }
}

// Função para inicializar ws-bot
async function initWsBot(): Promise<boolean> {
  try {
    const response = await fetch(`${WS_BOT_URL}/init`, {
      method: 'POST',
      timeout: 10000
    })
    
    if (response.ok) {
      const result = await response.json()
      return result.ok === true
    }
    return false
  } catch {
    return false
  }
}

// GET - Verificar status de saúde
export async function GET(request: NextRequest) {
  try {
    const startTime = Date.now()
    
    // Verificar se ws-bot está rodando
    const isRunning = await checkWsBotRunning()
    
    let wsBotStatus = null
    let isHealthy = false
    let state = 'unknown'
    let hasQr = false
    let lastError = null
    
    if (isRunning) {
      wsBotStatus = await getWsBotStatus()
      if (wsBotStatus) {
        state = wsBotStatus.state || 'unknown'
        hasQr = wsBotStatus.hasQR || false
        lastError = wsBotStatus.lastError || null
        isHealthy = isHealthyState(state)
      }
    }
    
    const healthStatus: HealthStatus = {
      ws_bot: {
        running: isRunning,
        healthy: isHealthy,
        state: state,
        has_qr: hasQr,
        last_error: lastError
      },
      timestamp: new Date().toISOString(),
      uptime: Date.now() - startTime
    }
    
    return NextResponse.json(healthStatus)
    
  } catch (error) {
    console.error('Erro ao verificar saúde do sistema:', error)
    
    return NextResponse.json({
      ws_bot: {
        running: false,
        healthy: false,
        state: 'error',
        last_error: 'Erro interno do servidor'
      },
      timestamp: new Date().toISOString(),
      uptime: 0
    }, { status: 500 })
  }
}

// POST - Executar ação de recuperação
export async function POST(request: NextRequest) {
  try {
    const { action } = await request.json()
    
    switch (action) {
      case 'reset_auth':
        const resetSuccess = await resetAuth()
        return NextResponse.json({ 
          success: resetSuccess,
          message: resetSuccess ? 'Autenticação resetada' : 'Falha ao resetar autenticação'
        })
        
      case 'init':
        const initSuccess = await initWsBot()
        return NextResponse.json({ 
          success: initSuccess,
          message: initSuccess ? 'ws-bot inicializado' : 'Falha ao inicializar ws-bot'
        })
        
      case 'reset_and_init':
        const resetResult = await resetAuth()
        if (resetResult) {
          // Aguardar um pouco antes de inicializar
          await new Promise(resolve => setTimeout(resolve, 2000))
          const initResult = await initWsBot()
          return NextResponse.json({ 
            success: initResult,
            message: initResult ? 'Reset e inicialização concluídos' : 'Falha na inicialização após reset'
          })
        } else {
          return NextResponse.json({ 
            success: false,
            message: 'Falha ao resetar autenticação'
          })
        }
        
      default:
        return NextResponse.json({ 
          success: false,
          message: 'Ação não reconhecida'
        }, { status: 400 })
    }
    
  } catch (error) {
    console.error('Erro ao executar ação de recuperação:', error)
    
    return NextResponse.json({ 
      success: false,
      message: 'Erro interno do servidor'
    }, { status: 500 })
  }
}
