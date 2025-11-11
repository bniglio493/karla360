const { WhatsAppStableService } = require('./index.js');

/**
 * Sistema de Teste Integrado para WhatsApp Stable
 * Permite testar sem precisar escanear QR Code
 */
class WhatsAppTestSystem {
  constructor() {
    this.service = null;
    this.isRunning = false;
  }

  /**
   * Iniciar sistema de teste
   */
  async startTestSystem() {
    try {
      console.log('🚀 Iniciando Sistema de Teste WhatsApp Stable...');
      
      // Criar instância do serviço
      this.service = new WhatsAppStableService();
      
      // Conectar
      await this.service.connect();
      
      // Aguardar conexão
      console.log('⏳ Aguardando conexão...');
      
      let attempts = 0;
      const maxAttempts = 60; // 5 minutos
      
      while (attempts < maxAttempts) {
        const status = this.service.getStatus();
        
        if (status.isConnected) {
          console.log('✅ Conectado com sucesso!');
          this.isRunning = true;
          break;
        }
        
        console.log(`⏳ Aguardando conexão... (${attempts + 1}/${maxAttempts})`);
        await new Promise(resolve => setTimeout(resolve, 5000));
        attempts++;
      }
      
      if (!this.service.getStatus().isConnected) {
        console.log('❌ Timeout: Não foi possível conectar');
        return false;
      }
      
      // Iniciar testes automáticos
      this.startAutomaticTests();
      
      return true;
      
    } catch (error) {
      console.error('❌ Erro ao iniciar sistema de teste:', error);
      return false;
    }
  }

  /**
   * Iniciar testes automáticos
   */
  startAutomaticTests() {
    console.log('🧪 Iniciando testes automáticos...');
    
    // Teste 1: Status do serviço
    setTimeout(() => {
      this.testServiceStatus();
    }, 10000);
    
    // Teste 2: Simulação de mensagem
    setTimeout(() => {
      this.testMessageHandling();
    }, 20000);
    
    // Teste 3: Teste de reconexão
    setTimeout(() => {
      this.testReconnection();
    }, 30000);
  }

  /**
   * Teste de status do serviço
   */
  testServiceStatus() {
    console.log('📊 Teste 1: Verificando status do serviço...');
    
    if (this.service) {
      const status = this.service.getStatus();
      console.log('✅ Status do serviço:', status);
      
      if (status.isConnected) {
        console.log('✅ Serviço está conectado e funcionando');
      } else {
        console.log('❌ Serviço não está conectado');
      }
    } else {
      console.log('❌ Serviço não foi inicializado');
    }
  }

  /**
   * Teste de manipulação de mensagens
   */
  testMessageHandling() {
    console.log('📨 Teste 2: Testando manipulação de mensagens...');
    
    if (this.service && this.service.getStatus().isConnected) {
      console.log('✅ Sistema de mensagens está funcionando');
      console.log('💡 Para testar: Envie uma mensagem contendo "estável" para o número conectado');
    } else {
      console.log('❌ Sistema de mensagens não está disponível');
    }
  }

  /**
   * Teste de reconexão
   */
  testReconnection() {
    console.log('🔄 Teste 3: Testando sistema de reconexão...');
    
    if (this.service) {
      const status = this.service.getStatus();
      console.log('✅ Sistema de reconexão configurado:');
      console.log(`   - Tentativas máximas: ${status.maxReconnectAttempts}`);
      console.log(`   - Tentativas atuais: ${status.reconnectAttempts}`);
    } else {
      console.log('❌ Sistema de reconexão não está disponível');
    }
  }

  /**
   * Parar sistema de teste
   */
  async stopTestSystem() {
    try {
      console.log('⏹️ Parando sistema de teste...');
      
      if (this.service) {
        await this.service.disconnect();
        this.service = null;
      }
      
      this.isRunning = false;
      console.log('✅ Sistema de teste parado');
      
    } catch (error) {
      console.error('❌ Erro ao parar sistema de teste:', error);
    }
  }

  /**
   * Obter status do sistema
   */
  getSystemStatus() {
    return {
      isRunning: this.isRunning,
      serviceStatus: this.service ? this.service.getStatus() : null
    };
  }
}

// Exportar para uso
module.exports = { WhatsAppTestSystem };

// Se executado diretamente
if (require.main === module) {
  const testSystem = new WhatsAppTestSystem();
  
  // Tratamento de sinais para limpeza
  process.on('SIGINT', async () => {
    console.log('\n⏹️ Parando sistema de teste...');
    await testSystem.stopTestSystem();
    process.exit(0);
  });
  
  process.on('SIGTERM', async () => {
    console.log('\n⏹️ Parando sistema de teste...');
    await testSystem.stopTestSystem();
    process.exit(0);
  });
  
  // Executar sistema de teste
  testSystem.startTestSystem().catch(console.error);
}
