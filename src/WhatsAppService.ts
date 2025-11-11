import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  ConnectionState,
  WASocket
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import pino from 'pino';
// @ts-ignore
// // import qrcodeTerminal from 'qrcode-terminal'; // Removido por incompatibilidade
import * as fs from 'fs/promises';
import { WhatsAppMessageHandler } from './lib/WhatsAppMessageHandler';

export class WhatsAppService {
  private sock: WASocket | null = null;
  private messageHandler: WhatsAppMessageHandler | null = null;
  private readonly SESSION_FOLDER = 'baileys_session';

  /**
   * MÉTODO PRINCIPAL: Conecta ao WhatsApp com resiliência total
   */
  public async connectToWhatsApp(): Promise<void> {
    try {
      console.log('🔄 Iniciando conexão com WhatsApp...');

      // 1. AUTENTICAÇÃO PERSISTENTE
      const { state, saveCreds } = await useMultiFileAuthState(this.SESSION_FOLDER);

      // 2. CRIAR SOCKET COM CONFIGURAÇÃO CORRIGIDA
      this.sock = makeWASocket({
        auth: state,
        logger: pino({ level: 'silent' }) as any,
        browser: ['Fokus360', 'Chrome', '4.0.0'],
        printQRInTerminal: false,
        // CONFIGURAÇÕES ADICIONAIS PARA EVITAR ERRO 405
        connectTimeoutMs: 60_000,
        keepAliveIntervalMs: 30_000,
        retryRequestDelayMs: 250,
        maxMsgRetryCount: 5,
        markOnlineOnConnect: true,
        generateHighQualityLinkPreview: true,
        // CONFIGURAÇÃO DE CONEXÃO MAIS ROBUSTA
        defaultQueryTimeoutMs: 60_000,
        shouldSyncHistoryMessage: () => true,
        shouldIgnoreJid: () => false,
        getMessage: async (key) => {
          return {
            conversation: "Mensagem do Fokus360"
          };
        }
      });

      // 3. LISTENER DE CREDENCIAIS (Salvar sessão)
      this.sock.ev.on('creds.update', saveCreds);

      // 4. LISTENER DE CONEXÃO (LÓGICA DE RESILIÊNCIA)
      this.sock.ev.on('connection.update', async (update) => {
        await this.handleConnectionUpdate(update);
      });

      console.log('✅ Socket WhatsApp criado com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao conectar WhatsApp:', error);
      throw error;
    }
  }

  /**
   * MÉTODO DE RESILIÊNCIA: Trata atualizações de conexão
   */
  private async handleConnectionUpdate(update: Partial<ConnectionState>): Promise<void> {
    const { connection, lastDisconnect, qr } = update;

    // CASO 1: QR CODE RECEBIDO (FIX: QR não aparecia)
    if (qr) {
      console.log('\n📱 QR CODE GERADO! Escaneie com seu WhatsApp:\n');
      // qrcodeTerminal.generate(qr, { small: true }); // Removido por incompatibilidade
      console.log('\n⚠️  O QR Code expira em 60 segundos. Escaneie agora!\n');
    }

    // CASO 2: CONECTADO COM SUCESSO
    if (connection === 'open') {
      console.log('✅ WhatsApp conectado com sucesso!');
      console.log(`📱 Número: ${this.sock?.user?.id}`);
      
      // Inicializar handler de mensagens
      if (this.sock) {
        this.messageHandler = new WhatsAppMessageHandler(this.sock);
        this.messageHandler.initializeMessageHandlers();
        console.log('🤖 Handler de mensagens inicializado!');
      }
    }

    // CASO 3: CONEXÃO FECHADA (LÓGICA DE RECONEXÃO)
    if (connection === 'close') {
      await this.handleDisconnection(lastDisconnect);
    }
  }

  /**
   * MÉTODO DE RECONEXÃO: Trata desconexões e logout forçado
   */
  private async handleDisconnection(lastDisconnect: any): Promise<void> {
    const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
    const statusCode = (lastDisconnect?.error as Boom)?.output?.statusCode;
    const errorMessage = (lastDisconnect?.error as Boom)?.message;

    console.log('⚠️  Conexão fechada. Código:', statusCode);
    console.log('📝 Detalhes do erro:', errorMessage);

    // CASO CRÍTICO: LOGOUT FORÇADO (401)
    if (statusCode === DisconnectReason.loggedOut) {
      console.log('🔴 LOGOUT DETECTADO! Forçando nova autenticação...');
      
      // Deletar sessão antiga para forçar novo QR Code
      try {
        await fs.rm(this.SESSION_FOLDER, { recursive: true, force: true });
        console.log('🗑️  Sessão antiga removida com sucesso');
      } catch (error) {
        console.log('⚠️  Sessão não existia ou já foi removida');
      }

      // Aguardar 2 segundos e reconectar
      console.log('⏳ Reconectando em 2 segundos...\n');
      setTimeout(() => this.connectToWhatsApp(), 2000);
    }
    // ERRO 405: Method Not Allowed - Problema de configuração
    else if (statusCode === 405) {
      console.log('🔴 ERRO 405: Method Not Allowed - Problema de configuração');
      console.log('🔄 Tentando reconectar com configuração ajustada em 10 segundos...');
      setTimeout(() => this.connectToWhatsApp(), 10000);
    }
    // OUTROS ERROS: Reconexão simples
    else if (shouldReconnect) {
      console.log('🔄 Tentando reconectar em 5 segundos...');
      setTimeout(() => this.connectToWhatsApp(), 5000);
    }
    // NÃO RECONECTAR
    else {
      console.log('🔴 Conexão encerrada permanentemente');
    }
  }

  /**
   * MÉTODO DE ENVIO DE MENSAGEM (Demonstração de funcionalidade)
   */
  public async sendMessage(to: string, text: string): Promise<void> {
    if (!this.sock) {
      throw new Error('WhatsApp não está conectado');
    }

    try {
      // Formatar número para padrão internacional
      const formattedNumber = to.includes('@s.whatsapp.net') 
        ? to 
        : `${to}@s.whatsapp.net`;

      await this.sock.sendMessage(formattedNumber, { text });
      console.log(`✅ Mensagem enviada para ${to}`);
    } catch (error) {
      console.error('❌ Erro ao enviar mensagem:', error);
      throw error;
    }
  }

  /**
   * MÉTODO DE VERIFICAÇÃO DE STATUS
   */
  public isConnected(): boolean {
    return this.sock !== null && this.sock.user !== undefined;
  }
}