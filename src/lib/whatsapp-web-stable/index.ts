import { Client } from 'whatsapp-web.js';
const { LocalAuth } = require('whatsapp-web.js/src/authStrategies/LocalAuth.js');
const { Message } = require('whatsapp-web.js/src/structures/Message.js');
// import * as qrcode from 'qrcode-terminal';
import * as dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

/**
 * Cliente WhatsApp Web.js Estável com Persistência de Sessão
 * Foco: Resolver problemas de instabilidade e persistência
 */
export class WhatsAppStableService {
  private client: Client;
  private isConnected: boolean = false;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 5000; // 5 segundos

  constructor() {
    console.log('🚀 Iniciando WhatsApp Stable Service...');
    
    // Configuração do cliente com persistência
    this.client = new Client({
      authStrategy: new LocalAuth({
        clientId: 'fokus360_session',
        dataPath: './whatsapp_sessions'
      }),
      puppeteer: {
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu'
        ],
        headless: true,
        ignoreDefaultArgs: ['--disable-extensions']
      },
      webVersionCache: {
        type: 'remote',
        remotePath: 'https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.2412.54.html'
      }
    });

    this.setupEventListeners();
  }

  /**
   * Configurar todos os event listeners
   */
  private setupEventListeners(): void {
    console.log('✅ Configurando event listeners...');

    // QR Code - Exibir no terminal
    this.client.on('qr', (qr: string) => {
      console.log('📱 QR Code gerado!');
      console.log('==================================================');
      console.log('📱 ESCANEIE O QR CODE ABAIXO COM SEU WHATSAPP:');
      console.log('==================================================');
      qrcode.generate(qr, { small: true });
      console.log('==================================================');
      console.log('📱 QR Code exibido acima - Escaneie com seu WhatsApp');
      console.log('==================================================');
    });

    // Cliente pronto
    this.client.on('ready', () => {
      console.log('✅ Cliente conectado e pronto!');
      this.isConnected = true;
      this.reconnectAttempts = 0;
      
      // Obter informações do cliente
      this.client.getState().then((state) => {
        console.log(`📊 Estado do cliente: ${state}`);
      });

      // Obter informações do número
      this.client.getNumberId().then((numberId) => {
        if (numberId) {
          console.log(`📱 Número conectado: ${numberId._serialized}`);
        }
      });
    });

    // Cliente autenticado
    this.client.on('authenticated', () => {
      console.log('🔐 Cliente autenticado com sucesso!');
    });

    // Falha na autenticação
    this.client.on('auth_failure', (msg: string) => {
      console.error('❌ Falha na autenticação:', msg);
      this.isConnected = false;
    });

    // Desconectado
    this.client.on('disconnected', (reason: string) => {
      console.log(`❌ Cliente desconectado: ${reason}`);
      this.isConnected = false;
      
      // Tentar reconectar se não for uma desconexão crítica
      if (reason !== 'LOGOUT' && this.reconnectAttempts < this.maxReconnectAttempts) {
        this.handleReconnection();
      } else {
        console.log('❌ Máximo de tentativas de reconexão atingido ou logout forçado');
      }
    });

    // Erro
    this.client.on('error', (error: Error) => {
      console.error('❌ Erro no cliente:', error.message);
    });

    // Mensagens recebidas
    this.client.on('message', (message: Message) => {
      this.handleMessage(message);
    });

    // Mudança de estado
    this.client.on('change_state', (state: string) => {
      console.log(`🔄 Estado mudou para: ${state}`);
    });
  }

  /**
   * Lidar com reconexão automática
   */
  private handleReconnection(): void {
    this.reconnectAttempts++;
    console.log(`🔄 Tentando reconectar em ${this.reconnectDelay}ms... (tentativa ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    
    setTimeout(() => {
      this.connect();
    }, this.reconnectDelay);
  }

  /**
   * Conectar ao WhatsApp
   */
  public async connect(): Promise<void> {
    try {
      console.log('🚀 Conectando ao WhatsApp...');
      await this.client.initialize();
    } catch (error) {
      console.error('❌ Erro ao conectar:', error);
      throw error;
    }
  }

  /**
   * Desconectar do WhatsApp
   */
  public async disconnect(): Promise<void> {
    try {
      console.log('⏹️ Desconectando do WhatsApp...');
      await this.client.destroy();
      this.isConnected = false;
      console.log('✅ Desconectado com sucesso');
    } catch (error) {
      console.error('❌ Erro ao desconectar:', error);
      throw error;
    }
  }

  /**
   * Enviar mensagem
   */
  public async sendMessage(to: string, message: string): Promise<void> {
    try {
      if (!this.isConnected) {
        throw new Error('Cliente não está conectado');
      }

      console.log(`📤 Enviando mensagem para ${to}: ${message}`);
      await this.client.sendMessage(to, message);
      console.log('✅ Mensagem enviada com sucesso');
    } catch (error) {
      console.error('❌ Erro ao enviar mensagem:', error);
      throw error;
    }
  }

  /**
   * Obter status do cliente
   */
  public getStatus(): {
    isConnected: boolean;
    reconnectAttempts: number;
    maxReconnectAttempts: number;
  } {
    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      maxReconnectAttempts: this.maxReconnectAttempts
    };
  }

  /**
   * Limpar sessão salva
   */
  public async clearSession(): Promise<void> {
    try {
      console.log('🗑️ Limpando sessão salva...');
      await this.client.destroy();
      this.isConnected = false;
      this.reconnectAttempts = 0;
      console.log('✅ Sessão limpa com sucesso');
    } catch (error) {
      console.error('❌ Erro ao limpar sessão:', error);
      throw error;
    }
  }

  /**
   * Lidar com mensagens recebidas
   */
  private async handleMessage(message: Message): Promise<void> {
    try {
      const messageText = message.body.toLowerCase();
      
      // Responder a mensagens que contenham "estável"
      if (messageText.includes('estável')) {
        const response = 'Eu sou estável com o Puppeteer! 🚀';
        console.log(`📨 Respondendo a mensagem: ${response}`);
        await message.reply(response);
      }
      
      // Log da mensagem recebida
      console.log(`📨 Mensagem recebida de ${message.from}: ${message.body}`);
    } catch (error) {
      console.error('❌ Erro ao processar mensagem:', error);
    }
  }
}

/**
 * Função principal para inicializar o serviço
 */
export async function initializeWhatsAppStable(): Promise<WhatsAppStableService> {
  const service = new WhatsAppStableService();
  await service.connect();
  return service;
}

// Exportar como padrão
export default WhatsAppStableService;
