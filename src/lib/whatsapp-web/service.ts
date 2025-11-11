// Desabilitar bufferutil para evitar conflitos de versão
process.env.WS_NO_BUFFER_UTIL = 'true'
process.env.WS_NO_UTF_8_VALIDATE = 'true'

// Importar configuração do WebSocket antes de qualquer outra coisa
import './ws-config.js'

import { Client, LocalAuth, Message } from 'whatsapp-web.js'
import { createServiceClient } from '@/lib/supabase/server'

type AgentContext = {
  id: string
  organization_id: string
  user_id: string | null
  created_by: string | null
  is_active?: boolean | null
  name?: string | null
}

export interface WhatsAppWebConfig {
  sessionName: string
  agentId: string
  phoneNumber?: string
}

export interface WhatsAppWebStatus {
  isConnected: boolean
  qrCode?: string
  phoneNumber?: string
  error?: string
}

export class WhatsAppWebService {
  private client: Client
  private config: WhatsAppWebConfig
  private qrCode: string | null = null
  private isConnected = false
  private phoneNumber: string | null = null
  private supabase = createServiceClient()
  private agentCache: { data: AgentContext | null; expiresAt: number } = { data: null, expiresAt: 0 }

  constructor(config: WhatsAppWebConfig) {
    this.config = config
    
    // Configurar o caminho do Chromium para o Puppeteer
    process.env.PUPPETEER_EXECUTABLE_PATH = '/Users/brunoniglio/.cache/puppeteer/chromium/mac-1045629/chrome-mac/Chromium.app/Contents/MacOS/Chromium'
    
    console.log('🔍 Configurando WhatsApp Web client...')
    console.log('PUPPETEER_EXECUTABLE_PATH:', process.env.PUPPETEER_EXECUTABLE_PATH)
    
    this.client = new Client({
      authStrategy: new LocalAuth({
        clientId: `whatsapp-web-${config.agentId}`
      }),
      puppeteer: {
        headless: true,
        executablePath: '/Users/brunoniglio/.cache/puppeteer/chromium/mac-1045629/chrome-mac/Chromium.app/Contents/MacOS/Chromium',
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
          '--disable-web-security',
          '--disable-features=VizDisplayCompositor'
        ]
      }
    })

    this.setupEventListeners()
  }

  private async getAgentContext(force = false): Promise<AgentContext | null> {
    try {
      if (!this.supabase) return null
      const now = Date.now()
      if (!force && this.agentCache.data && now < this.agentCache.expiresAt) {
        return this.agentCache.data
      }

      const { data, error } = await this.supabase
        .from('ai_agents')
        .select('id, organization_id, user_id, created_by, is_active, name')
        .eq('id', this.config.agentId)
        .maybeSingle()

      if (error) {
        console.error('❌ Error fetching agent context:', error)
        if (!force && this.agentCache.data) {
          return this.agentCache.data
        }
        this.agentCache = { data: null, expiresAt: now + 5_000 }
        return null
      }

      if (!data || data.is_active === false) {
        console.warn('⚠️ Agent inactive or not found for WhatsApp Web:', this.config.agentId)
        this.agentCache = { data: null, expiresAt: now + 5_000 }
        return null
      }

      this.agentCache = { data, expiresAt: now + 30_000 }
      return data
    } catch (err) {
      console.error('❌ Unexpected error resolving agent context:', err)
      if (!force && this.agentCache.data) {
        return this.agentCache.data
      }
      this.agentCache = { data: null, expiresAt: Date.now() + 5_000 }
      return null
    }
  }

  private setupEventListeners() {
    // QR Code generated
    this.client.on('qr', async (qr) => {
      console.log('QR Code generated for agent:', this.config.agentId)
      this.qrCode = qr
      await this.updateAgentStatus({
        isConnected: false,
        qrCode: this.qrCode
      })
    })

    // Client ready
    this.client.on('ready', async () => {
      console.log('WhatsApp Web connected for agent:', this.config.agentId)
      this.isConnected = true
      this.phoneNumber = this.client.info?.wid?.user || null
      
      await this.updateAgentStatus({
        isConnected: true,
        phoneNumber: this.phoneNumber || undefined
      })
    })

    // Message received
    this.client.on('message', async (message) => {
      await this.handleIncomingMessage(message)
    })

    // Authentication failure
    this.client.on('auth_failure', async (msg) => {
      console.error('WhatsApp Web auth failure:', msg)
      await this.updateAgentStatus({
        isConnected: false,
        error: 'Authentication failed'
      })
    })

    // Disconnected
    this.client.on('disconnected', async (reason) => {
      console.log('WhatsApp Web disconnected:', reason)
      this.isConnected = false
      await this.updateAgentStatus({
        isConnected: false,
        error: 'Disconnected'
      })
    })
  }

  async start(): Promise<void> {
    try {
      await this.client.initialize()
    } catch (error) {
      console.error('Error starting WhatsApp Web client:', error)
      await this.updateAgentStatus({
        isConnected: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  }

  async stop(): Promise<void> {
    try {
      console.log(`🔌 Desconectando WhatsApp Web para agente: ${this.config.agentId}`);
      this.isConnected = false;
      this.phoneNumber = null;
      
      // Atualizar status no banco antes de destruir
      await this.updateAgentStatus({
        isConnected: false,
        error: 'Disconnected by system'
      });
      
      // Destruir o cliente
      await this.client.destroy();
      
      console.log(`✅ WhatsApp Web desconectado para agente: ${this.config.agentId}`);
    } catch (error) {
      console.error('Error stopping WhatsApp Web client:', error);
      // Tentar atualizar status mesmo se a destruição falhar
      try {
        await this.updateAgentStatus({
          isConnected: false,
          error: error instanceof Error ? error.message : 'Disconnection error'
        });
      } catch (updateErr) {
        console.error('Error updating status after stop:', updateErr);
      }
    }
  }
  
  async disconnect(): Promise<void> {
    // Alias para stop() para manter compatibilidade
    await this.stop();
  }

  async sendMessage(to: string, message: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      if (!this.isConnected) {
        return {
          success: false,
          error: 'WhatsApp Web not connected'
        }
      }

      const chatId = `${to}@c.us`
      const result = await this.client.sendMessage(chatId, message)
      
      return {
        success: true,
        messageId: result.id._serialized
      }
    } catch (error) {
      console.error('Error sending message:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  async sendImage(to: string, imagePath: string, caption?: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      if (!this.isConnected) {
        return {
          success: false,
          error: 'WhatsApp Web not connected'
        }
      }

      const chatId = `${to}@c.us`
      const result = await this.client.sendMessage(chatId, {
        image: { url: imagePath },
        caption: caption || ''
      })
      
      return {
        success: true,
        messageId: result.id._serialized
      }
    } catch (error) {
      console.error('Error sending image:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  private async handleIncomingMessage(message: Message): Promise<void> {
    try {
      if (!this.supabase) return

      const contact = await message.getContact()
      const phoneNumber = contact.number
      const messageText = message.body
      const messageId = message.id._serialized
      const timestamp = message.timestamp * 1000

      const agentContext = await this.getAgentContext()
      const organizationId = agentContext?.organization_id || '00000000-0000-0000-0000-000000000001'
      const createdBy =
        agentContext?.user_id ||
        agentContext?.created_by ||
        '00000000-0000-0000-0000-000000000004'

      console.log(`📱 Nova mensagem WhatsApp Web recebida de ${phoneNumber}: ${messageText}`)

      // Find or create contact
      const { data: existingContact, error: contactError } = await this.supabase
        .from('contacts')
        .select('*')
        .eq('phone', phoneNumber)
        .eq('organization_id', organizationId)
        .maybeSingle()

      let contactId: string
      let resolvedOrganizationId = organizationId
      
      if ((contactError && contactError.code !== 'PGRST116') || !existingContact) {
        // Create new contact
        const { data: newContact, error: createError } = await this.supabase
          .from('contacts')
          .insert({
            name: contact.name || `WhatsApp ${phoneNumber}`,
            phone: phoneNumber,
            source: 'whatsapp_web',
            organization_id: resolvedOrganizationId,
            created_by: createdBy,
            updated_by: createdBy
          })
          .select()
          .single()

        if (createError) {
          console.error('Error creating contact:', createError)
          return
        }
        contactId = newContact.id
        resolvedOrganizationId = newContact.organization_id
        console.log(`✅ Novo contato criado: ${contactId}`)
      } else {
        contactId = existingContact.id
        resolvedOrganizationId = existingContact.organization_id || resolvedOrganizationId
        console.log(`✅ Contato existente encontrado: ${contactId}`)
      }

      // Create or update conversation FIRST (before message to avoid trigger issues)
      await this.createOrUpdateConversation(contactId, organizationId)

      // Create message record
      const { data: messageData, error: messageError } = await this.supabase
        .from('messages')
        .insert({
          organization_id: resolvedOrganizationId,
          contact_id: contactId,
          channel: 'WHATSAPP_WEB',
          direction: 'INBOUND',
          content: messageText,
          external_id: messageId,
          thread_id: phoneNumber,
          created_at: new Date(timestamp).toISOString(),
          created_by: createdBy,
          updated_by: createdBy,
          status: 'DELIVERED',
          agent_id: this.config.agentId
        })
        .select()
        .single()

      if (messageError) {
        console.error('Error creating message:', messageError)
        return
      }

      console.log(`✅ Mensagem salva no banco: ${messageData.id}`)

      // Process with AI agent
      await this.processWithAI(messageText, phoneNumber, contactId)
    } catch (error) {
      console.error('Error handling incoming message:', error)
    }
  }

  private async createOrUpdateConversation(contactId: string, organizationId: string): Promise<void> {
    try {
      if (!this.supabase) return

      console.log(`🔍 Verificando conversa para contato: ${contactId}, agente: ${this.config.agentId}`)

      // Check if conversation already exists
      const { data: existingConversation, error: conversationError } = await this.supabase
        .from('conversations')
        .select('*')
        .eq('contact_id', contactId)
        .eq('agent_id', this.config.agentId)
        .single()

      if (conversationError && conversationError.code !== 'PGRST116') {
        console.error('Error checking conversation:', conversationError)
        return
      }

      if (!existingConversation) {
        // Create new conversation
        // Tentar criar conversa diretamente (pode falhar devido ao RLS)
        const { data: newConversation, error: createError } = await this.supabase
          .from('conversations')
          .insert({
            contact_id: contactId,
            agent_id: this.config.agentId,
            status: 'ai_handling',
            created_by: '00000000-0000-0000-0000-000000000004',
            updated_by: '00000000-0000-0000-0000-000000000004'
          })
          .select()
          .single()

        if (createError) {
          console.error('Error creating conversation:', createError)
          // Se falhar devido ao RLS, continuar sem criar conversa
          console.log('⚠️ Conversa não criada devido ao RLS, continuando...')
          return
        }

        console.log(`✅ Nova conversa criada: ${newConversation.id}`)
      } else {
        // Update existing conversation
        const { error: updateError } = await this.supabase
          .from('conversations')
          .update({
            updated_at: new Date().toISOString(),
            metadata: {
              ...existingConversation.metadata,
              last_activity: new Date().toISOString(),
              message_count: (existingConversation.metadata?.message_count || 0) + 1
            }
          })
          .eq('id', existingConversation.id)

        if (updateError) {
          console.error('Error updating conversation:', updateError)
          return
        }

        console.log(`✅ Conversa atualizada: ${existingConversation.id}`)
      }
    } catch (error) {
      console.error('Error creating/updating conversation:', error)
    }
  }

  private async processWithAI(messageText: string, phoneNumber: string, contactId: string): Promise<void> {
    try {
      if (!this.supabase) return

      console.log(`🤖 Processando mensagem com IA: ${messageText}`)

      // Get agent configuration
      const { data: agent, error: agentError} = await this.supabase
        .from('ai_agents')
        .select('*')
        .eq('id', this.config.agentId)
        .single()

      if (agentError || !agent) {
        console.error('Error fetching agent:', agentError)
        return
      }

      console.log(`✅ Agente encontrado: ${agent.name}`)
      console.log(`🎯 Auto Qualify: ${agent.auto_qualify}, Auto Respond: ${agent.auto_respond}`)

      // 🤖 QUALIFICAÇÃO AUTOMÁTICA DE LEAD (se habilitado)
      if (agent.auto_qualify) {
        console.log(`🤖 Iniciando qualificação automática do lead...`)
        try {
          const qualifyResponse = await fetch('http://localhost:3001/api/ai/qualify-lead', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contact_id: contactId,
              agent_id: this.config.agentId
            })
          })

          if (qualifyResponse.ok) {
            const qualifyData = await qualifyResponse.json()
            console.log(`✅ Lead qualificado automaticamente:`, qualifyData.qualification)
            
            // Se a qualificação retornou uma resposta sugerida e auto_respond está ativo, use ela
            if (agent.auto_respond && qualifyData.qualification?.ai_response) {
              const aiResponse = qualifyData.qualification.ai_response
              console.log(`🤖 Usando resposta da IA de qualificação: ${aiResponse}`)
              
              // Send response via WhatsApp Web
              const result = await this.sendMessage(phoneNumber, aiResponse)
              
              if (result.success) {
                console.log(`✅ Resposta enviada via WhatsApp Web`)
                
                // Save outgoing message
                await this.supabase
                  .from('messages')
                  .insert({
                    organization_id: agent.organization_id,
                    contact_id: contactId,
                    channel: 'WHATSAPP_WEB',
                    direction: 'OUTBOUND',
                    content: aiResponse,
                    external_id: result.messageId,
                    thread_id: phoneNumber,
                    created_at: new Date().toISOString(),
                    created_by: agent.user_id,
                    updated_by: '00000000-0000-0000-0000-000000000004',
                    status: 'SENT',
                    agent_id: this.config.agentId
                  })
                
                return // Retorna aqui pois já respondeu
              }
            }
          } else {
            console.warn(`⚠️ Falha na qualificação automática:`, await qualifyResponse.text())
          }
        } catch (qualifyError) {
          console.error('❌ Erro na qualificação automática:', qualifyError)
          // Continua mesmo se a qualificação falhar
        }
      }

      // 📤 RESPOSTA AUTOMÁTICA (fallback se não usou a resposta da qualificação)
      if (agent.auto_respond) {
        // Generate AI response
        const aiResponse = await this.generateAIResponse(agent, messageText)
        console.log(`🤖 Resposta da IA gerada (fallback): ${aiResponse}`)

        // Send response via WhatsApp Web
        const result = await this.sendMessage(phoneNumber, aiResponse)
        
        if (result.success) {
          console.log(`✅ Resposta enviada via WhatsApp Web`)
          
          // Save outgoing message
          const { data: messageData, error: messageError } = await this.supabase
            .from('messages')
            .insert({
              organization_id: agent.organization_id,
              contact_id: contactId,
              channel: 'WHATSAPP_WEB',
              direction: 'OUTBOUND',
              content: aiResponse,
              external_id: result.messageId,
              thread_id: phoneNumber,
              created_at: new Date().toISOString(),
              created_by: agent.user_id,
              updated_by: '00000000-0000-0000-0000-000000000004', // System user
              status: 'SENT',
              agent_id: this.config.agentId
            })
            .select()
            .single()

          if (messageError) {
            console.error('Error saving outgoing message:', messageError)
          } else {
            console.log(`✅ Mensagem de saída salva: ${messageData.id}`)
          }
        } else {
          console.error('❌ Erro ao enviar resposta:', result.error)
        }
      } // Fecha o if (agent.auto_respond)
    } catch (error) {
      console.error('Error processing with AI:', error)
    }
  }

  private async generateAIResponse(agent: any, messageText: string): Promise<string> {
    console.log(`🤖 Gerando resposta com LLM real para: "${messageText}"`)
    
    try {
      // Chamar API real de IA
      const response = await fetch(`http://localhost:3001/api/ai-agents/${agent.id}/test-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageText,
          conversationHistory: [] // Pode ser expandido para incluir histórico
        })
      })

      if (response.ok) {
        const data = await response.json()
        console.log(`✅ Resposta da IA gerada com sucesso`)
        return data.response
      } else {
        const error = await response.json()
        console.error(`⚠️ Erro na API de IA:`, error)
        
        // Fallback para resposta padrão se a API falhar
        return this.generateFallbackResponse(agent, messageText)
      }
    } catch (error) {
      console.error(`❌ Erro ao chamar API de IA:`, error)
      
      // Fallback para resposta padrão se houver erro
      return this.generateFallbackResponse(agent, messageText)
    }
  }

  private generateFallbackResponse(agent: any, messageText: string): string {
    console.log(`📝 Usando resposta fallback para: "${messageText}"`)
    
    const agentName = agent.name || 'Assistente'
    const agentRole = agent.role || 'seu assistente virtual'
    const openingMessage = agent.opening_message || 'Estou aqui para ajudar!'
    
    const lowerMessage = messageText.toLowerCase()
    
    // Greeting responses
    if (lowerMessage.includes('olá') || lowerMessage.includes('oi') || lowerMessage.includes('bom dia') || lowerMessage.includes('boa tarde') || lowerMessage.includes('boa noite')) {
      return `Olá! 👋 Sou ${agentName}, ${agentRole}. ${openingMessage} Como posso ajudá-lo hoje?`
    }
    
    // Thank you responses
    if (lowerMessage.includes('obrigado') || lowerMessage.includes('valeu') || lowerMessage.includes('obrigada')) {
      return `De nada! 😊 Fico feliz em poder ajudar. Se precisar de mais alguma coisa, estou aqui!`
    }
    
    // Default response
    return `Olá! Sou ${agentName}. Recebi sua mensagem: "${messageText}". ${openingMessage}`
  }

  private async updateAgentStatus(status: WhatsAppWebStatus): Promise<void> {
    try {
      if (!this.supabase) return

      // Buscar configuração atual para preservar outros campos (ex: API key, session_name, etc.)
      const { data: channelData } = await this.supabase
        .from('ai_agent_channels')
        .select('config')
        .eq('agent_id', this.config.agentId)
        .eq('channel_type', 'WHATSAPP_WEB')
        .single()

      const existingConfig = (channelData?.config as Record<string, any>) || {}

      const updatedConfig = {
        ...existingConfig,
        // Atualiza indicadores de conexão em ambos os padrões (snake_case e camelCase)
        is_connected: status.isConnected ?? existingConfig.is_connected ?? false,
        isConnected: status.isConnected ?? existingConfig.isConnected ?? false,
        // Atualiza telefone em ambos os padrões
        phone_number: status.phoneNumber ?? existingConfig.phone_number ?? existingConfig.phoneNumber,
        phoneNumber: status.phoneNumber ?? existingConfig.phoneNumber ?? existingConfig.phone_number,
        // QR Code (mantém se não houver um novo)
        qrCode: status.qrCode ?? existingConfig.qrCode,
        // Session name em ambos os formatos
        session_name: existingConfig.session_name || this.config.sessionName,
        sessionName: existingConfig.sessionName || this.config.sessionName,
        // Timestamp da última atualização
        lastUpdated: new Date().toISOString()
      }

      await this.supabase
        .from('ai_agent_channels')
        .update({
          config: updatedConfig
        })
        .eq('agent_id', this.config.agentId)
        .eq('channel_type', 'WHATSAPP_WEB')
    } catch (error) {
      console.error('Error updating agent status:', error)
    }
  }

  getStatus(): WhatsAppWebStatus {
    return {
      isConnected: this.isConnected,
      qrCode: this.qrCode || undefined,
      phoneNumber: this.phoneNumber || undefined
    }
  }
}

// Singleton to manage multiple WhatsApp Web instances
class WhatsAppWebManager {
  private instances: Map<string, WhatsAppWebService> = new Map()

  async getInstance(agentId: string): Promise<WhatsAppWebService | null> {
    console.log('🔍 Getting WhatsApp Web instance for agent:', agentId)
    
    if (this.instances.has(agentId)) {
      console.log('✅ Found existing instance for agent:', agentId)
      return this.instances.get(agentId)!
    }

    try {
      const supabase = createServiceClient()
      if (!supabase) {
        console.error('❌ Supabase client not available')
        return null
      }

      console.log('🔍 Searching for channel in database...')
      const { data: channel, error } = await supabase
        .from('ai_agent_channels')
        .select('config')
        .eq('agent_id', agentId)
        .eq('channel_type', 'WHATSAPP_WEB')
        .eq('is_active', true)
        .single()

      if (error) {
        console.error('❌ Database error:', error)
        return null
      }

      if (!channel?.config) {
        console.error('❌ No WhatsApp Web config found for agent:', agentId)
        return null
      }

      console.log('✅ Channel found, creating service instance...')
      const service = new WhatsAppWebService({
        sessionName: channel.config.sessionName || `agent-${agentId}`,
        agentId,
        phoneNumber: channel.config.phoneNumber
      })

      this.instances.set(agentId, service)
      console.log('✅ Service instance created and stored')
      return service
    } catch (error) {
      console.error('❌ Error creating WhatsApp Web instance:', error)
      return null
    }
  }

  async stopInstance(agentId: string): Promise<void> {
    const instance = this.instances.get(agentId)
    if (instance) {
      await instance.stop()
      this.instances.delete(agentId)
    }
  }

  async stopAll(): Promise<void> {
    for (const [agentId, instance] of this.instances) {
      await instance.stop()
    }
    this.instances.clear()
  }
}

export const whatsappWebManager = new WhatsAppWebManager()
