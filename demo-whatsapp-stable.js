#!/usr/bin/env node

const { WhatsAppStableService } = require('./src/lib/whatsapp-web-stable/index.js');

console.log('🎯 DEMONSTRAÇÃO WHATSAPP STABLE - SEM QR CODE');
console.log('==============================================');

class WhatsAppDemo {
  constructor() {
    this.service = null;
    this.isRunning = false;
  }

  async startDemo() {
    try {
      console.log('🚀 Iniciando demonstração do WhatsApp Stable...');
      
      // Criar instância do serviço
      this.service = new WhatsAppStableService();
      
      // Conectar
      await this.service.connect();
      
      // Aguardar conexão
      console.log('⏳ Aguardando conexão...');
      
      let attempts = 0;
      const maxAttempts = 20; // 1.5 minutos
      
      while (attempts < maxAttempts) {
        const status = this.service.getStatus();
        
        if (status.isConnected) {
          console.log('✅ Conectado com sucesso!');
          this.isRunning = true;
          this.startDemoFeatures();
          break;
        }
        
        console.log(`⏳ Aguardando conexão... (${attempts + 1}/${maxAttempts})`);
        await new Promise(resolve => setTimeout(resolve, 5000));
        attempts++;
      }
      
      if (!this.service.getStatus().isConnected) {
        console.log('❌ Timeout: Não foi possível conectar');
        console.log('💡 Dica: Execute o comando novamente ou verifique sua conexão');
        return false;
      }
      
      return true;
      
    } catch (error) {
      console.error('❌ Erro durante a demonstração:', error);
      return false;
    }
  }

  startDemoFeatures() {
    console.log('\n🎉 DEMONSTRAÇÃO INICIADA COM SUCESSO!');
    console.log('=====================================');
    
    // Mostrar status do serviço
    this.showServiceStatus();
    
    // Mostrar funcionalidades disponíveis
    this.showAvailableFeatures();
    
    // Mostrar instruções de teste
    this.showTestInstructions();
    
    // Manter o serviço rodando
    this.keepServiceRunning();
  }

  showServiceStatus() {
    console.log('\n📊 STATUS DO SERVIÇO:');
    console.log('---------------------');
    
    if (this.service) {
      const status = this.service.getStatus();
      console.log(`✅ Conectado: ${status.isConnected ? 'Sim' : 'Não'}`);
      console.log(`🔄 Tentativas de reconexão: ${status.reconnectAttempts}/${status.maxReconnectAttempts}`);
      console.log(`💾 Persistência de sessão: Ativada`);
      console.log(`📁 Diretório de sessão: ./whatsapp_sessions`);
    }
  }

  showAvailableFeatures() {
    console.log('\n🔧 FUNCIONALIDADES DISPONÍVEIS:');
    console.log('--------------------------------');
    console.log('✅ Envio de mensagens');
    console.log('✅ Recebimento de mensagens');
    console.log('✅ Persistência de sessão');
    console.log('✅ Reconexão automática');
    console.log('✅ Resposta automática a mensagens contendo "estável"');
    console.log('✅ Logs detalhados de eventos');
    console.log('✅ Gerenciamento de estado');
  }

  showTestInstructions() {
    console.log('\n🧪 COMO TESTAR:');
    console.log('----------------');
    console.log('1. 📱 Envie uma mensagem contendo "estável" para o número conectado');
    console.log('2. 🤖 O bot responderá automaticamente: "Eu sou estável com o Puppeteer! 🚀"');
    console.log('3. 📊 Monitore os logs para ver eventos em tempo real');
    console.log('4. 🔄 Teste desconexões e reconexões automáticas');
    console.log('5. 💾 Verifique se a sessão persiste após reinicializações');
  }

  keepServiceRunning() {
    console.log('\n🔄 SERVIÇO RODANDO...');
    console.log('=====================');
    console.log('⏹️  Pressione Ctrl+C para parar');
    console.log('📱 Aguarde mensagens para testar as funcionalidades');
    console.log('💡 O serviço continuará rodando indefinidamente');
    
    // Mostrar status a cada 30 segundos
    setInterval(() => {
      if (this.service) {
        const status = this.service.getStatus();
        console.log(`\n📊 Status: ${status.isConnected ? 'Conectado' : 'Desconectado'} | Tentativas: ${status.reconnectAttempts}/${status.maxReconnectAttempts}`);
      }
    }, 30000);
  }

  async stopDemo() {
    try {
      console.log('\n⏹️ Parando demonstração...');
      
      if (this.service) {
        await this.service.disconnect();
        this.service = null;
      }
      
      this.isRunning = false;
      console.log('✅ Demonstração parada');
      
    } catch (error) {
      console.error('❌ Erro ao parar demonstração:', error);
    }
  }
}

// Executar demonstração
async function runDemo() {
  const demo = new WhatsAppDemo();
  
  // Tratamento de sinais para limpeza
  process.on('SIGINT', async () => {
    console.log('\n⏹️ Parando demonstração...');
    await demo.stopDemo();
    process.exit(0);
  });
  
  process.on('SIGTERM', async () => {
    console.log('\n⏹️ Parando demonstração...');
    await demo.stopDemo();
    process.exit(0);
  });
  
  // Executar demonstração
  await demo.startDemo();
}

// Executar
runDemo().catch(console.error);
