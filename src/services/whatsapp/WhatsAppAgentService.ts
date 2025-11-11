import { makeWASocket, DisconnectReason, useMultiFileAuthState, ConnectionState } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import { getWebSocketManager } from '@/lib/websocket/server';
import qrcode from 'qrcode';
import '@/lib/baileys-polyfill';

// Desabilitar funcionalidades de produção que dependem do banco
const PRODUCTION_FEATURES_DISABLED = true;

interface WhatsAppAgentConfig {
  agentId: string;
  organizationId: string;
  autoReconnect?: boolean;
  maxRetries?: number;
}

interface WhatsAppAgentStatus {
  isConnected: boolean;
  connectionState: string;
  agentName: string;
  phoneNumber?: string;
  qrCode?: string;
  lastActivity?: Date;
  retryCount: number;
  maxRetries: number;
}

export class WhatsAppAgentService {
  private socket: any = null;
  private config: WhatsAppAgentConfig;
  private status: WhatsAppAgentStatus;
  private agent: any = null;
  private webSocketManager = getWebSocketManager();
  private reconnectTimer: NodeJS.Timeout | null = null;

  constructor(config: WhatsAppAgentConfig) {
    this.config = {
      autoReconnect: true,
      maxRetries: 3,
      ...config
    };
    
    this.status = {
      isConnected: false,
      connectionState: 'disconnected',
      agentName: 'Carregando...',
      retryCount: 0,
      maxRetries: this.config.maxRetries || 3
    };
  }

  async connect(): Promise<void> {
    try {
      console.log(`🚀 [Fokus360] Conectando agente ${this.config.agentId} ao WhatsApp...`);
      
      // Carregar agente (modo de teste)
      await this.loadAgent();
      
      // Verificar canal WhatsApp
      const hasChannel = await this.checkWhatsAppChannel();
      if (!hasChannel) {
        throw new Error('Canal WhatsApp não configurado para este agente');
      }

      // Configurar autenticação
      const { state, saveCreds } = await useMultiFileAuthState(`whatsapp_sessions/session-${this.config.agentId}`);
      
      // Criar logger customizado para evitar erro do Baileys
      const customLogger = {
        level: 'info',
        child: () => customLogger,
        trace: () => {},
        debug: () => {},
        info: (...args: any[]) => console.log('[Baileys]', ...args),
        warn: (...args: any[]) => console.warn('[Baileys]', ...args),
        error: (...args: any[]) => console.error('[Baileys]', ...args),
        fatal: (...args: any[]) => console.error('[Baileys FATAL]', ...args)
      };

      // Criar socket
      this.socket = makeWASocket({
        auth: state,
        printQRInTerminal: false,
        logger: customLogger,
        browser: ['Fokus360', 'Chrome', '1.0.0'],
        defaultQueryTimeoutMs: 60000,
        keepAliveIntervalMs: 30000,
        connectTimeoutMs: 60000,
        retryRequestDelayMs: 250,
        markOnlineOnConnect: true,
        generateHighQualityLinkPreview: true,
        getMessage: async (key) => {
          return {
            conversation: 'Mensagem de teste'
          };
        }
      });

      // Configurar event listeners
      this.setupEventListeners();

      // Salvar credenciais quando necessário
      this.socket.ev.on('creds.update', saveCreds);

      console.log(`✅ [Fokus360] Event listeners configurados para agente ${this.config.agentId}`);
      
      // Atualizar status
      this.status.connectionState = 'connecting';
      this.webSocketManager.emitStatusUpdate(this.config.agentId, 'connecting');

    } catch (error) {
      console.error(`❌ [Fokus360] Erro ao conectar agente ${this.config.agentId}:`, error);
      this.status.connectionState = 'error';
      this.webSocketManager.emitStatusUpdate(this.config.agentId, 'error');
      throw error;
    }
  }

  private async loadAgent(): Promise<void> {
    // Modo de teste - criar agente mock se não existir
    if (this.config.organizationId === 'test-org-id') {
      this.agent = {
        id: this.config.agentId,
        name: 'Agente WhatsApp Teste',
        description: 'Agente de teste para integração WhatsApp',
        organization_id: this.config.organizationId,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      this.status.agentName = this.agent.name;
      return;
    }

    // Em produção, carregar do banco de dados
    if (!PRODUCTION_FEATURES_DISABLED) {
      // Código de produção aqui
    }
  }

  private async checkWhatsAppChannel(): Promise<boolean> {
    // Modo de teste - sempre retornar true
    if (this.config.organizationId === 'test-org-id') {
      return true;
    }

    // Em produção, verificar no banco de dados
    if (!PRODUCTION_FEATURES_DISABLED) {
      // Código de produção aqui
    }

    return true;
  }

  private setupEventListeners(): void {
    if (!this.socket) return;

    // Evento de atualização de conexão
    this.socket.ev.on('connection.update', async (update: any) => {
      await this.handleConnectionUpdate(update);
    });

    // Evento de mensagens recebidas
    this.socket.ev.on('messages.upsert', async (messageUpdate: any) => {
      await this.handleIncomingMessages(messageUpdate);
    });

    // Evento de mensagens enviadas
    this.socket.ev.on('messages.update', async (messageUpdate: any) => {
      await this.handleMessageUpdate(messageUpdate);
    });
  }

  private async handleConnectionUpdate(update: any): Promise<void> {
    const { connection, lastDisconnect, qr } = update;

    console.log(`🔄 [Fokus360] Agente ${this.config.agentId} - Conexão: ${connection}`);

    if (connection === 'open') {
      this.status.isConnected = true;
      this.status.connectionState = 'connected';
      this.status.retryCount = 0;
      
      // Obter número do telefone
      const phoneNumber = this.socket?.user?.id?.split(':')[0];
      if (phoneNumber) {
        this.status.phoneNumber = phoneNumber;
        this.webSocketManager.emitWhatsAppConnected(this.config.agentId, phoneNumber);
      }
      
      this.webSocketManager.emitStatusUpdate(this.config.agentId, 'connected');
      console.log(`✅ [Fokus360] Agente ${this.config.agentId} conectado com sucesso!`);
      
    } else if (connection === 'close') {
      this.status.isConnected = false;
      this.status.connectionState = 'disconnected';
      
      const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
      
      if (shouldReconnect && this.config.autoReconnect && this.status.retryCount < this.status.maxRetries) {
        this.status.retryCount++;
        const delay = Math.min(1000 * Math.pow(2, this.status.retryCount), 30000);
        
        console.log(`🔄 [Fokus360] Agente ${this.config.agentId} - Reconectando em ${delay}ms... (${this.status.retryCount}/${this.status.maxRetries})`);
        
        this.reconnectTimer = setTimeout(() => {
          this.connect().catch(console.error);
        }, delay);
      } else {
        console.log(`⚠️ [Fokus360] Agente ${this.config.agentId} desconectado`);
        this.webSocketManager.emitWhatsAppDisconnected(this.config.agentId, 'Connection closed');
      }
      
      this.webSocketManager.emitStatusUpdate(this.config.agentId, 'disconnected');
      
    } else if (qr) {
      this.status.connectionState = 'qr_pending';
      this.status.qrCode = qr;
      
      // Gerar QR Code para terminal
      qrcode.toString(qr, { type: 'terminal', small: true }).then(qrString => {
        console.log(qrString);
      });
      
      this.webSocketManager.emitQRGenerated(this.config.agentId, qr);
      this.webSocketManager.emitStatusUpdate(this.config.agentId, 'qr_pending');
    }
  }

  private async handleIncomingMessages(messageUpdate: any): Promise<void> {
    const { messages, type } = messageUpdate;
    
    if (type !== 'notify') return;

    for (const message of messages) {
      if (!message.key.fromMe && message.message) {
        console.log(`📨 [Fokus360] Mensagem recebida: ${JSON.stringify(message.message)}`);
        
        // Processar mensagem
        await this.processIncomingMessage(message);
        
        // Emitir evento WebSocket
        this.webSocketManager.emitMessageReceived(
          this.config.agentId,
          message.key.remoteJid,
          message.message.conversation || 'Mensagem de mídia',
          message.message
        );
      }
    }
  }

  private async processIncomingMessage(message: any): Promise<void> {
    // Processar mensagem recebida
    const messageText = message.message?.conversation || 'Mensagem de mídia';
    const from = message.key.remoteJid;
    
    console.log(`🔄 [Fokus360] Processando mensagem de ${from}: ${messageText}`);
    
    // Aqui você pode integrar com o sistema de agentes IA
    // Por enquanto, apenas logamos a mensagem
  }

  private async handleMessageUpdate(messageUpdate: any): Promise<void> {
    // Processar atualizações de mensagens enviadas
    console.log(`📤 [Fokus360] Atualização de mensagem: ${JSON.stringify(messageUpdate)}`);
  }

  async sendMessage(to: string, message: string): Promise<void> {
    if (!this.socket || !this.status.isConnected) {
      throw new Error('Agente não conectado');
    }

    try {
      console.log(`📤 [Fokus360] Enviando mensagem para ${to}: ${message}`);
      
      await this.socket.sendMessage(to, { text: message });
      
      // Emitir evento WebSocket
      this.webSocketManager.emitMessageSent(
        this.config.agentId,
        to,
        message,
        'text'
      );
      
      console.log(`✅ [Fokus360] Mensagem enviada com sucesso para ${to}`);
      
    } catch (error) {
      console.error(`❌ [Fokus360] Erro ao enviar mensagem para ${to}:`, error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.socket) {
      await this.socket.logout();
      this.socket = null;
    }

    this.status.isConnected = false;
    this.status.connectionState = 'disconnected';
    this.status.retryCount = 0;
    
    console.log(`🔌 [Fokus360] Agente ${this.config.agentId} desconectado`);
  }

  getStatus(): WhatsAppAgentStatus {
    return { ...this.status };
  }
}

// Função de conveniência para obter serviço
export function getWhatsAppAgentService(agentId: string, organizationId: string): WhatsAppAgentService {
  const config: WhatsAppAgentConfig = {
    agentId,
    organizationId,
    autoReconnect: true,
    maxRetries: 3
  };
  
  return new WhatsAppAgentService(config);
}

// Função para conectar agente WhatsApp (compatibilidade com API)
export async function connectWhatsAppAgent(config: WhatsAppAgentConfig): Promise<{
  success: boolean;
  qrCode?: string;
  phoneNumber?: string;
  status: string;
  error?: string;
}> {
  try {
    const service = new WhatsAppAgentService(config);
    
    // Conectar sem aguardar
    service.connect().catch(console.error);
    
    // Aguardar um pouco para o QR Code ser gerado
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const status = service.getStatus();
    
    return {
      success: true,
      qrCode: status.qrCode,
      phoneNumber: status.phoneNumber,
      status: status.connectionState
    };
  } catch (error) {
    return {
      success: false,
      status: 'error',
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    };
  }
}