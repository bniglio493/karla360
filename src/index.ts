import { WhatsAppService } from './WhatsAppService';

async function main() {
  console.log('🚀 Iniciando serviço WhatsApp Fokus360...\n');

  const whatsappService = new WhatsAppService();

  try {
    await whatsappService.connectToWhatsApp();

    // Exemplo de envio de mensagem após conectar
    setTimeout(async () => {
      if (whatsappService.isConnected()) {
        console.log('📤 Testando envio de mensagem...');
        try {
          // Substitua pelo número que deseja testar
          await whatsappService.sendMessage('5511999999999', '🚀 Olá! Esta é uma mensagem de teste do Fokus360 CRM!');
          console.log('✅ Mensagem de teste enviada com sucesso!');
        } catch (error) {
          console.error('❌ Erro ao enviar mensagem de teste:', error);
        }
      } else {
        console.log('⚠️  WhatsApp não está conectado. Pulando teste de envio.');
      }
    }, 15000); // Aguarda 15 segundos após conectar

  } catch (error) {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  }
}

main();
