import { WASocket, proto } from '@whiskeysockets/baileys';
import { createClient } from '@supabase/supabase-js';

// Tipos para as mensagens
interface WhatsAppMessage {
  id: string;
  from: string;
  to: string;
  content: string;
  type: 'text' | 'image' | 'audio' | 'video' | 'document' | 'location' | 'contact';
  timestamp: Date;
  mediaUrl?: string;
  metadata?: any;
}

interface Conversation {
  id: string;
  whatsapp_id: string;
  contact_name?: string;
  contact_phone?: string;
  status: 'active' | 'archived' | 'blocked';
  last_message_at?: Date;
  last_message_content?: string;
  unread_count: number;
}

export class WhatsAppMessageHandler {
  private supabase: any;
  private sock: WASocket;

  constructor(sock: WASocket) {
    this.sock = sock;
    this.supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
  }

  /**
   * Inicializa os listeners de mensagens
   */
  public initializeMessageHandlers(): void {
    console.log('🔧 Inicializando handlers de mensagens WhatsApp...');

    // Listener para mensagens recebidas
    this.sock.ev.on('messages.upsert', async (m) => {
      try {
        for (const message of m.messages) {
          if (message.key.fromMe) continue; // Ignorar mensagens enviadas por nós
          
          await this.handleIncomingMessage(message);
        }
      } catch (error) {
        console.error('❌ Erro ao processar mensagens:', error);
      }
    });

    // Listener para atualizações de status de mensagem
    this.sock.ev.on('message-receipt.update', async (updates) => {
      try {
        for (const update of updates) {
          await this.handleMessageStatusUpdate(update);
        }
      } catch (error) {
        console.error('❌ Erro ao processar atualização de status:', error);
      }
    });

    console.log('✅ Handlers de mensagens inicializados com sucesso!');
  }

  /**
   * Processa mensagem recebida
   */
  private async handleIncomingMessage(message: proto.IWebMessageInfo): Promise<void> {
    try {
      const messageData = this.extractMessageData(message);
      if (!messageData) return;

      console.log(`📨 Nova mensagem de ${messageData.from}: ${messageData.content}`);

      // Buscar ou criar conversa
      const conversation = await this.findOrCreateConversation(messageData.from);
      
      // Salvar mensagem no banco
      await this.saveMessage(messageData, conversation.id);

      // Atualizar conversa
      await this.updateConversation(conversation.id, {
        last_message_at: messageData.timestamp,
        last_message_content: messageData.content,
        unread_count: conversation.unread_count + 1
      });

      // Processar comando se for uma mensagem de texto
      if (messageData.type === 'text') {
        await this.processCommand(messageData, conversation);
      }

      console.log(`✅ Mensagem processada e salva: ${messageData.id}`);
    } catch (error) {
      console.error('❌ Erro ao processar mensagem recebida:', error);
    }
  }

  /**
   * Extrai dados da mensagem do WhatsApp
   */
  private extractMessageData(message: proto.IWebMessageInfo): WhatsAppMessage | null {
    try {
      const key = message.key;
      if (!key || !key.remoteJid) return null;

      const messageContent = message.message;
      if (!messageContent) return null;

      let content = '';
      let type: WhatsAppMessage['type'] = 'text';
      let mediaUrl = '';

      // Extrair conteúdo baseado no tipo de mensagem
      if (messageContent.conversation) {
        content = messageContent.conversation;
        type = 'text';
      } else if (messageContent.extendedTextMessage) {
        content = messageContent.extendedTextMessage.text || '';
        type = 'text';
      } else if (messageContent.imageMessage) {
        content = messageContent.imageMessage.caption || '[Imagem]';
        type = 'image';
        mediaUrl = messageContent.imageMessage.url || '';
      } else if (messageContent.audioMessage) {
        content = '[Áudio]';
        type = 'audio';
        mediaUrl = messageContent.audioMessage.url || '';
      } else if (messageContent.videoMessage) {
        content = messageContent.videoMessage.caption || '[Vídeo]';
        type = 'video';
        mediaUrl = messageContent.videoMessage.url || '';
      } else if (messageContent.documentMessage) {
        content = messageContent.documentMessage.caption || '[Documento]';
        type = 'document';
        mediaUrl = messageContent.documentMessage.url || '';
      } else if (messageContent.locationMessage) {
        content = '[Localização]';
        type = 'location';
      } else if (messageContent.contactMessage) {
        content = '[Contato]';
        type = 'contact';
      }

      return {
        id: key.id || '',
        from: key.remoteJid,
        to: key.participant || '',
        content,
        type,
        timestamp: new Date((() => {
          const raw: any = (message as any)?.messageTimestamp;
          if (raw == null) return Date.now();
          // Trata number, string numérica, Long {low, high}
          if (typeof raw === 'number') return raw * 1000;
          if (typeof raw === 'string') {
            const n = Number(raw);
            return isNaN(n) ? Date.now() : n * 1000;
          }
          if (typeof raw === 'object' && (typeof raw.low !== 'undefined' || typeof raw.high !== 'undefined')) {
            const low = Number(raw.low ?? 0);
            const high = Number(raw.high ?? 0);
            const seconds = high ? high * Math.pow(2, 32) + low : low;
            return isNaN(seconds) ? Date.now() : seconds * 1000;
          }
          const n = Number(raw);
          return isNaN(n) ? Date.now() : n * 1000;
        })()),
        mediaUrl: mediaUrl || undefined,
        metadata: {
          messageTimestamp: message.messageTimestamp,
          pushName: message.pushName,
          messageStubType: message.messageStubType
        }
      };
    } catch (error) {
      console.error('❌ Erro ao extrair dados da mensagem:', error);
      return null;
    }
  }

  /**
   * Busca ou cria conversa
   */
  private async findOrCreateConversation(whatsappId: string): Promise<Conversation> {
    try {
      // Buscar conversa existente
      const { data: existingConversation, error: findError } = await this.supabase
        .from('whatsapp_conversations')
        .select('*')
        .eq('whatsapp_id', whatsappId)
        .single();

      if (existingConversation && !findError) {
        return existingConversation;
      }

      // Criar nova conversa
      const phoneNumber = whatsappId.replace('@s.whatsapp.net', '');
      const { data: newConversation, error: createError } = await this.supabase
        .from('whatsapp_conversations')
        .insert({
          whatsapp_id: whatsappId,
          contact_phone: phoneNumber,
          status: 'active',
          unread_count: 0
        })
        .select()
        .single();

      if (createError) {
        throw new Error(`Erro ao criar conversa: ${createError.message}`);
      }

      console.log(`✅ Nova conversa criada: ${whatsappId}`);
      return newConversation;
    } catch (error) {
      console.error('❌ Erro ao buscar/criar conversa:', error);
      throw error;
    }
  }

  /**
   * Salva mensagem no banco de dados
   */
  private async saveMessage(messageData: WhatsAppMessage, conversationId: string): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('whatsapp_messages')
        .insert({
          conversation_id: conversationId,
          whatsapp_message_id: messageData.id,
          sender_id: messageData.from,
          recipient_id: messageData.to,
          content: messageData.content,
          message_type: messageData.type,
          direction: 'inbound',
          status: 'sent',
          media_url: messageData.mediaUrl,
          metadata: messageData.metadata
        });

      if (error) {
        throw new Error(`Erro ao salvar mensagem: ${error.message}`);
      }
    } catch (error) {
      console.error('❌ Erro ao salvar mensagem:', error);
      throw error;
    }
  }

  /**
   * Atualiza conversa
   */
  private async updateConversation(conversationId: string, updates: Partial<Conversation>): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('whatsapp_conversations')
        .update(updates)
        .eq('id', conversationId);

      if (error) {
        throw new Error(`Erro ao atualizar conversa: ${error.message}`);
      }
    } catch (error) {
      console.error('❌ Erro ao atualizar conversa:', error);
      throw error;
    }
  }

  /**
   * Processa comandos de texto
   */
  private async processCommand(messageData: WhatsAppMessage, conversation: Conversation): Promise<void> {
    const content = messageData.content.toLowerCase().trim();
    
    // Comando de ajuda
    if (content === '/help' || content === '/ajuda') {
      await this.sendHelpMessage(messageData.from);
    }
    
    // Comando de status
    else if (content === '/status' || content === '/status') {
      await this.sendStatusMessage(messageData.from);
    }
    
    // Comando para falar com atendente
    else if (content === '/atendente' || content === '/suporte') {
      await this.sendSupportMessage(messageData.from);
    }
    
    // Comando para informações do CRM
    else if (content.startsWith('/lead ')) {
      const leadInfo = content.replace('/lead ', '');
      await this.processLeadCommand(messageData.from, leadInfo);
    }
  }

  /**
   * Envia mensagem de ajuda
   */
  private async sendHelpMessage(to: string): Promise<void> {
    const helpText = `🤖 *Fokus360 CRM - Comandos Disponíveis*

/help ou /ajuda - Mostra esta mensagem
/status - Status da sua conta
/atendente ou /suporte - Falar com atendente
/lead [informações] - Registrar novo lead

Digite qualquer comando para começar!`;

    await this.sock.sendMessage(to, { text: helpText });
  }

  /**
   * Envia mensagem de status
   */
  private async sendStatusMessage(to: string): Promise<void> {
    const statusText = `📊 *Status da sua conta*

✅ Conectado ao Fokus360 CRM
📱 WhatsApp integrado
🤖 Sistema ativo

Para mais informações, digite /help`;

    await this.sock.sendMessage(to, { text: statusText });
  }

  /**
   * Envia mensagem de suporte
   */
  private async sendSupportMessage(to: string): Promise<void> {
    const supportText = `👨‍💼 *Atendimento Fokus360*

Um de nossos atendentes entrará em contato em breve!

⏰ Horário de atendimento: 8h às 18h
📞 Suporte: (11) 99999-9999
📧 Email: suporte@fokus360.com

Obrigado por entrar em contato!`;

    await this.sock.sendMessage(to, { text: supportText });
  }

  /**
   * Processa comando de lead
   */
  private async processLeadCommand(from: string, leadInfo: string): Promise<void> {
    try {
      // Aqui você pode integrar com o sistema de leads existente
      const leadText = `📝 *Novo Lead Registrado*

Informações: ${leadInfo}
Status: Em análise
Próximos passos: Nossa equipe entrará em contato

Obrigado pelo interesse no Fokus360!`;

      await this.sock.sendMessage(from, { text: leadText });
      
      // TODO: Salvar lead no banco de dados
      console.log(`📝 Lead registrado de ${from}: ${leadInfo}`);
    } catch (error) {
      console.error('❌ Erro ao processar comando de lead:', error);
    }
  }

  /**
   * Atualiza status de mensagem
   */
  private async handleMessageStatusUpdate(update: any): Promise<void> {
    try {
      if (!update.key || !update.key.id) return;

      const { error } = await this.supabase
        .from('whatsapp_messages')
        .update({ 
          status: update.status || 'delivered',
          updated_at: new Date().toISOString()
        })
        .eq('whatsapp_message_id', update.key.id);

      if (error) {
        console.error('❌ Erro ao atualizar status da mensagem:', error);
      }
    } catch (error) {
      console.error('❌ Erro ao processar atualização de status:', error);
    }
  }
}

