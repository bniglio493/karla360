#!/usr/bin/env node

/**
 * Exemplo Ultra-Simples do Baileys Service
 * 
 * Este arquivo demonstra como usar a versão ultra-simplificada
 * do serviço Baileys para conectar ao WhatsApp.
 * 
 * Para executar:
 * npx tsx src/lib/whatsapp-baileys/ultra-simple-example.ts
 */

import { connectToWhatsAppUltraSimple, getUltraSimpleBaileysStatus, disconnectUltraSimpleBaileys } from './ultra-simple'

async function main() {
  console.log('🚀 Iniciando exemplo ULTRA-SIMPLES do Baileys Service...')
  
  const agentId = 'ultra-simple-agent-001'
  
  try {
    // Conectar ao WhatsApp
    console.log('📱 Conectando ao WhatsApp...')
    const service = await connectToWhatsAppUltraSimple(agentId)

    // Aguardar conexão
    console.log('⏳ Aguardando conexão...')
    
    // Verificar status a cada 5 segundos
    const statusInterval = setInterval(() => {
      const status = getUltraSimpleBaileysStatus(agentId)
      console.log('📊 Status:', status)
      
      if (status?.isConnected) {
        console.log('✅ Conectado com sucesso!')
        clearInterval(statusInterval)
      }
    }, 5000)

    // Manter o processo rodando
    process.on('SIGINT', async () => {
      console.log('\n🛑 Desconectando...')
      await disconnectUltraSimpleBaileys(agentId)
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
