#!/usr/bin/env node

/**
 * Exemplo Funcional do Baileys Service
 * 
 * Este arquivo demonstra como usar a versão funcional
 * do serviço Baileys para conectar ao WhatsApp.
 * 
 * Para executar:
 * npx tsx src/lib/whatsapp-baileys/working-example.ts
 */

import { connectToWhatsAppWorking, getWorkingBaileysStatus, disconnectWorkingBaileys } from './working'

async function main() {
  console.log('🚀 Iniciando exemplo FUNCIONAL do Baileys Service...')
  
  const agentId = 'working-agent-001'
  
  try {
    // Conectar ao WhatsApp
    console.log('📱 Conectando ao WhatsApp...')
    const service = await connectToWhatsAppWorking(agentId)

    // Aguardar conexão
    console.log('⏳ Aguardando conexão...')
    
    // Verificar status a cada 5 segundos
    const statusInterval = setInterval(() => {
      const status = getWorkingBaileysStatus(agentId)
      console.log('📊 Status:', status)
      
      if (status?.isConnected) {
        console.log('✅ Conectado com sucesso!')
        clearInterval(statusInterval)
      }
    }, 5000)

    // Manter o processo rodando
    process.on('SIGINT', async () => {
      console.log('\n🛑 Desconectando...')
      await disconnectWorkingBaileys(agentId)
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
