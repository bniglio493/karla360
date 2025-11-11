#!/usr/bin/env ts-node

import { WhatsAppService } from './src/whatsapp-service'

async function main() {
  console.log('🧪 Testando WhatsApp Service...')
  
  const service = new WhatsAppService()
  
  try {
    await service.initialize()
    
    // Monitorar status a cada 5 segundos
    const statusInterval = setInterval(() => {
      const status = service.getStatus()
      console.log('📊 Status:', status)
    }, 5000)
    
    // Manter o processo rodando
    process.on('SIGINT', async () => {
      console.log('\n🛑 Desconectando...')
      clearInterval(statusInterval)
      await service.disconnect()
      process.exit(0)
    })
    
    // Manter o processo vivo
    setInterval(() => {
      // Heartbeat
    }, 1000)
    
  } catch (error) {
    console.error('❌ Erro no teste:', error)
    process.exit(1)
  }
}

main()
