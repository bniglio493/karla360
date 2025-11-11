import { NextRequest, NextResponse } from 'next/server'
import { spawn } from 'child_process'
import path from 'path'
import fs from 'fs'

/**
 * API Route para iniciar WS-Bot automaticamente
 * Inicia o WS-Bot se não estiver rodando
 */
export async function POST(request: NextRequest) {
  try {
    const WS_BOT_URL = process.env.WS_BOT_URL || 'http://localhost:8080'
    
    // Verificar se já está rodando
    try {
      const healthCheck = await fetch(`${WS_BOT_URL}/status`, {
        signal: AbortSignal.timeout(2000)
      })
      
      if (healthCheck.ok) {
        const data = await healthCheck.json()
        return NextResponse.json({
          success: true,
          message: 'WS-Bot já está rodando',
          alreadyRunning: true,
          data
        })
      }
    } catch (error) {
      // WS-Bot não está rodando, continuar para iniciar
    }

    // Verificar se pasta ws-bot existe
    const wsBotPath = path.join(process.cwd(), 'ws-bot')
    if (!fs.existsSync(wsBotPath)) {
      return NextResponse.json({
        success: false,
        error: 'Pasta ws-bot não encontrada'
      }, { status: 404 })
    }

    // Verificar se package.json existe
    const packageJsonPath = path.join(wsBotPath, 'package.json')
    if (!fs.existsSync(packageJsonPath)) {
      return NextResponse.json({
        success: false,
        error: 'ws-bot não está configurado corretamente'
      }, { status: 404 })
    }

    // Verificar se precisa fazer build (se dist não existe)
    const distPath = path.join(wsBotPath, 'dist')
    if (!fs.existsSync(distPath)) {
      console.log('📦 WS-Bot precisa ser buildado primeiro...')
      // Tentar fazer build (mas não bloquear se falhar)
      try {
        const buildProcess = spawn('npm', ['run', 'build'], {
          cwd: wsBotPath,
          stdio: 'pipe',
          shell: true
        })
        
        // Aguardar build completar (máximo 30 segundos)
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => {
            buildProcess.kill()
            reject(new Error('Build timeout'))
          }, 30000)
          
          buildProcess.on('close', (code) => {
            clearTimeout(timeout)
            if (code === 0) {
              resolve(undefined)
            } else {
              reject(new Error(`Build failed with code ${code}`))
            }
          })
        })
        console.log('✅ Build do WS-Bot concluído')
      } catch (buildError) {
        console.warn('⚠️ Erro ao fazer build do WS-Bot, tentando iniciar mesmo assim:', buildError)
        // Continuar mesmo se build falhar - pode usar tsx em dev
      }
    }

    // Criar diretório de logs se não existir
    const logsDir = path.join(process.cwd(), 'logs')
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true })
    }

    // Iniciar WS-Bot em background usando spawn
    const logFile = path.join(logsDir, `ws-bot-${Date.now()}.log`)
    const logStream = fs.createWriteStream(logFile, { flags: 'a' })
    
    console.log('🚀 Iniciando WS-Bot automaticamente...')
    
    // Tentar usar npm start primeiro (produção), se falhar tenta npm run dev (desenvolvimento)
    let startCommand = 'start'
    const distIndex = path.join(wsBotPath, 'dist', 'index.js')
    if (!fs.existsSync(distIndex)) {
      // Se não tem dist, usar dev mode
      startCommand = 'dev'
      console.log('📦 Usando modo desenvolvimento (npm run dev)')
    }
    
    // Usar spawn para iniciar em background
    const childProcess = spawn('npm', ['run', startCommand], {
      cwd: wsBotPath,
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: true
    })

    // Redirecionar output para log
    childProcess.stdout?.pipe(logStream)
    childProcess.stderr?.pipe(logStream)

    // Não esperar pelo processo - deixar rodar em background
    childProcess.unref()

    // Aguardar alguns segundos para o WS-Bot inicializar
    let isHealthy = false
    let attempts = 0
    const maxAttempts = 15 // 15 segundos

    while (attempts < maxAttempts && !isHealthy) {
      await new Promise(resolve => setTimeout(resolve, 1000))
      attempts++

      try {
        const healthCheck = await fetch(`${WS_BOT_URL}/status`, {
          signal: AbortSignal.timeout(2000)
        })
        
        if (healthCheck.ok) {
          isHealthy = true
          break
        }
      } catch {
        // Ainda não está pronto, continuar aguardando
      }
    }

    if (isHealthy) {
      return NextResponse.json({
        success: true,
        message: '✅ WS-Bot iniciado com sucesso!',
        started: true,
        logFile: path.basename(logFile)
      })
    } else {
      return NextResponse.json({
        success: false,
        error: 'WS-Bot iniciado mas não está respondendo ainda',
        message: 'Aguarde alguns segundos e tente novamente',
        logFile: path.basename(logFile)
      }, { status: 202 }) // Accepted - iniciou mas ainda não está pronto
    }

  } catch (error) {
    console.error('❌ Erro ao iniciar WS-Bot:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro ao iniciar WS-Bot',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}

/**
 * GET para verificar status sem iniciar
 */
export async function GET() {
  try {
    const WS_BOT_URL = process.env.WS_BOT_URL || 'http://localhost:8080'
    
    const healthCheck = await fetch(`${WS_BOT_URL}/status`, {
      signal: AbortSignal.timeout(2000)
    })
    
    if (healthCheck.ok) {
      const data = await healthCheck.json()
      return NextResponse.json({
        success: true,
        running: true,
        data
      })
    }

    return NextResponse.json({
      success: false,
      running: false,
      message: 'WS-Bot não está rodando'
    })

  } catch (error) {
    return NextResponse.json({
      success: false,
      running: false,
      message: 'WS-Bot não está rodando'
    })
  }
}

