const { makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const { Boom } = require('@hapi/boom');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const fs = require('fs').promises;
const path = require('path');

const SESSION_FOLDER = 'baileys_session';

class WhatsAppService {
  constructor() {
    this.sock = null;
    this.isConnecting = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    console.log('🚀 WhatsAppService inicializado');
  }

  async connectToWhatsApp() {
    if (this.isConnecting) {
      console.log('⚠️ Conexão já em andamento...');
      return;
    }

    this.isConnecting = true;
    console.log('📱 Conectando ao WhatsApp...');

    try {
      // Usar useMultiFileAuthState para persistência
      const { state, saveCreds } = await useMultiFileAuthState(SESSION_FOLDER);

      // Criar socket com logger FIX
      this.sock = makeWASocket({
        auth: state,
        logger: pino({ level: 'silent' }), // FIX: Evita erro logger.child
        browser: ['Fokus360', 'Chrome', '4.0'],
        printQRInTerminal: false, // Vamos usar qrcode-terminal
      });

      // Listener para credenciais
      this.sock.ev.on('creds.update', saveCreds);

      // Listener de conexão - LÓGICA DE RESILIÊNCIA
      this.sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;

        console.log('🔄 Status da conexão:', connection);

        if (qr) {
          console.log('📱 QR Code recebido! Escaneie com seu WhatsApp:');
          console.log('═══════════════════════════════════════════════════════════');
          qrcode.generate(qr, { small: true });
          console.log('═══════════════════════════════════════════════════════════');
          console.log('⏳ Aguardando escaneamento...');
        }

        if (connection === 'close') {
          console.log('❌ Conexão fechada');
          
          const shouldReconnect = (lastDisconnect?.error)?.output?.statusCode !== DisconnectReason.loggedOut;
          
          if (shouldReconnect) {
            console.log('🔄 Tentando reconectar...');
            this.reconnectAttempts++;
            
            if (this.reconnectAttempts <= this.maxReconnectAttempts) {
              setTimeout(() => {
                this.isConnecting = false;
                this.connectToWhatsApp();
              }, 5000);
            } else {
              console.log('❌ Máximo de tentativas de reconexão atingido');
            }
          } else {
            console.log('🚪 Logout detectado! Limpando sessão...');
            await this.clearSession();
            this.reconnectAttempts = 0;
            this.isConnecting = false;
            setTimeout(() => {
              this.connectToWhatsApp();
            }, 2000);
          }
        } else if (connection === 'open') {
          console.log('✅ Conectado ao WhatsApp com sucesso!');
          this.reconnectAttempts = 0;
          this.isConnecting = false;
          
          // Configurar listeners de mensagens
          this.setupMessageListeners();
        }
      });

      // Listener de mensagens
      this.sock.ev.on('messages.upsert', (m) => {
        console.log('📨 Nova mensagem recebida:', m);
      });

    } catch (error) {
      console.error('❌ Erro ao conectar:', error);
      this.isConnecting = false;
      
      // Tentar reconectar após erro
      setTimeout(() => {
        this.connectToWhatsApp();
      }, 5000);
    }
  }

  setupMessageListeners() {
    console.log('🎧 Configurando listeners de mensagens...');
    
    this.sock.ev.on('messages.upsert', (m) => {
      const msg = m.messages[0];
      if (!msg.message) return;

      console.log('📨 Mensagem recebida de:', msg.key.remoteJid);
      console.log('📝 Conteúdo:', msg.message.conversation || msg.message.extendedTextMessage?.text);
    });
  }

  async sendMessage(to, message) {
    if (!this.sock) {
      throw new Error('WhatsApp não conectado');
    }

    try {
      await this.sock.sendMessage(to, { text: message });
      console.log('✅ Mensagem enviada para:', to);
    } catch (error) {
      console.error('❌ Erro ao enviar mensagem:', error);
      throw error;
    }
  }

  async clearSession() {
    try {
      await fs.rm(SESSION_FOLDER, { recursive: true, force: true });
      console.log('🧹 Sessão limpa com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao limpar sessão:', error);
    }
  }

  async disconnect() {
    if (this.sock) {
      await this.sock.logout();
      this.sock = null;
      console.log('👋 Desconectado do WhatsApp');
    }
  }

  isConnected() {
    return this.sock && this.sock.user;
  }
}

async function main() {
  console.log('🚀 Iniciando Fokus360 WhatsApp Service...');
  
  const whatsappService = new WhatsAppService();
  
  // Conectar ao WhatsApp
  await whatsappService.connectToWhatsApp();
  
  // Manter o processo rodando
  process.on('SIGINT', async () => {
    console.log('\n🛑 Encerrando serviço...');
    await whatsappService.disconnect();
    process.exit(0);
  });
}

main().catch(console.error);

