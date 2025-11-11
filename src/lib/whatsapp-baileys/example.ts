#!/usr/bin/env node

/**
 * Exemplo de uso do Baileys Service
 * 
 * Este arquivo demonstra como usar o serviço Baileys para conectar
 * e gerenciar mensagens do WhatsApp de forma robusta.
 * 
 * Para executar:
 * npx tsx src/lib/whatsapp-baileys/example.ts
 */

import { connectToWhatsApp, getBaileysStatus, disconnectBaileys } from './index'

async function main() {
  console.log('🚀 Iniciando exemplo do Baileys Service...')
  
  const agentId = 'example-agent-001'
  
  try {
    // Conectar ao WhatsApp
    console.log('📱 Conectando ao WhatsApp...')
    const service = await connectToWhatsApp(agentId, {
      printQRInTerminal: true,
      maxRetries: 3
    })

    // Aguardar conexão
    console.log('⏳ Aguardando conexão...')
    
    // Verificar status a cada 5 segundos
    const statusInterval = setInterval(() => {
      const status = getBaileysStatus(agentId)
      console.log('📊 Status:', status)
      
      if (status?.isConnected) {
        console.log('✅ Conectado com sucesso!')
        clearInterval(statusInterval)
      }
    }, 5000)

    // Manter o processo rodando
    process.on('SIGINT', async () => {
      console.log('\n🛑 Desconectando...')
      await disconnectBaileys(agentId)
      process.exit(0)
    })

    // Manter o processo vivo
    setInterval(() => {
      // Processo continua rodando
    }, 1000)

  } catch (error) {
    console.error('❌ Erro no exemplo:', error)
    process.exit(1)
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main()
}

export { main }
