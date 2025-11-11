import { WhatsAppService } from './src/WhatsAppService';

async function main() {
  console.log('🚀 Iniciando Fokus360 WhatsApp Service...');
  
  const whatsappService = new WhatsAppService();
  
  // Conectar ao WhatsApp
  await whatsappService.connectToWhatsApp();
  
  // Manter o processo rodando
  process.on('SIGINT', async () => {
    console.log('\n🛑 Encerrando serviço...');
    process.exit(0);
  });
  
  // Exemplo de envio de mensagem (descomente para testar)
  // setTimeout(async () => {
  //   if (whatsappService.isConnected()) {
  //     try {
  //       await whatsappService.sendMessage('5511999999999@c.us', 'Teste do Fokus360!');
  //     } catch (error) {
  //       console.error('Erro ao enviar mensagem:', error);
  //     }
  //   }
  // }, 10000);
}

main().catch(console.error);
