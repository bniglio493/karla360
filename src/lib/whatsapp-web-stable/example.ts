import { WhatsAppStableService } from './index';

/**
 * Exemplo de uso do WhatsApp Stable Service
 */
async function example() {
  console.log('🚀 Iniciando exemplo do WhatsApp Stable Service...');
  
  let service: WhatsAppStableService | null = null;
  
  try {
    // Criar instância do serviço
    service = new WhatsAppStableService();
    
    // Conectar
    await service.connect();
    
    // Aguardar conexão
    console.log('⏳ Aguardando conexão...');
    
    let attempts = 0;
    const maxAttempts = 60; // 5 minutos
    
    while (attempts < maxAttempts) {
      const status = service.getStatus();
      
      if (status.isConnected) {
        console.log('✅ Conectado com sucesso!');
        break;
      }
      
      console.log(`⏳ Aguardando conexão... (${attempts + 1}/${maxAttempts})`);
      await new Promise(resolve => setTimeout(resolve, 5000));
      attempts++;
    }
    
    if (!service.getStatus().isConnected) {
      console.log('❌ Timeout: Não foi possível conectar');
      return;
    }
    
    // Exemplo de envio de mensagem
    console.log('📤 Exemplo de envio de mensagem...');
    console.log('💡 Para testar, envie uma mensagem contendo "estável" para o número conectado');
    
    // Manter o serviço rodando
    console.log('🔄 Serviço rodando... Pressione Ctrl+C para parar');
    
    // Aguardar indefinidamente
    await new Promise(() => {});
    
  } catch (error) {
    console.error('❌ Erro durante o exemplo:', error);
  } finally {
    if (service) {
      try {
        await service.disconnect();
        console.log('✅ Serviço desconectado');
      } catch (error) {
        console.error('❌ Erro ao desconectar:', error);
      }
    }
  }
}

// Executar exemplo
if (require.main === module) {
  example().catch(console.error);
}

export { example };
