import { createClient } from '@/lib/supabase/client'

export interface WhatsAppMessage {
  to: string
  type: 'text' | 'template' | 'interactive'
  text?: {
    body: string
  }
  template?: {
    name: string
    language: {
      code: string
    }
    components?: any[]
  }
  interactive?: {
    type: 'button' | 'list'
    body: {
      text: string
    }
    action: {
      buttons?: Array<{
        type: 'reply'
        reply: {
          id: string
          title: string
        }
      }>
      sections?: Array<{
        title: string
        rows: Array<{
          id: string
          title: string
          description?: string
        }>
      }>
    }
  }
}

export interface WhatsAppConfig {
  phoneNumberId: string
  accessToken: string
  verifyToken: string
  webhookUrl: string
}

export class WhatsAppService {
  private config: WhatsAppConfig
  private baseUrl = 'https://graph.facebook.com/v18.0'

  constructor(config: WhatsAppConfig) {
    this.config = config
  }

  async sendMessage(message: WhatsAppMessage): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/${this.config.phoneNumberId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: message.to,
          type: message.type,
          ...message
        })
      })

      const data = await response.json()

      if (!response.ok) {
        console.error('WhatsApp API Error:', data)
        return {
          success: false,
          error: data.error?.message || 'Failed to send message'
        }
      }

      return {
        success: true,
        messageId: data.messages?.[0]?.id
      }
    } catch (error) {
      console.error('WhatsApp Service Error:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  async sendTextMessage(to: string, text: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
    return this.sendMessage({
      to,
      type: 'text',
      text: { body: text }
    })
  }

  async sendTemplateMessage(to: string, templateName: string, languageCode: string = 'pt_BR', components?: any[]): Promise<{ success: boolean; messageId?: string; error?: string }> {
    return this.sendMessage({
      to,
      type: 'template',
      template: {
        name: templateName,
        language: { code: languageCode },
        components
      }
    })
  }

  async sendInteractiveMessage(to: string, bodyText: string, buttons: Array<{ id: string; title: string }>): Promise<{ success: boolean; messageId?: string; error?: string }> {
    return this.sendMessage({
      to,
      type: 'interactive',
      interactive: {
        type: 'button',
        body: { text: bodyText },
        action: {
          buttons: buttons.map(button => ({
            type: 'reply' as const,
            reply: {
              id: button.id,
              title: button.title
            }
          }))
        }
      }
    })
  }

  async verifyWebhook(mode: string, token: string, challenge: string): Promise<boolean> {
    return mode === 'subscribe' && token === this.config.verifyToken
  }

  async validateSignature(payload: string, signature: string): Promise<boolean> {
    const crypto = await import('crypto')
    const expectedSignature = crypto
      .createHmac('sha256', this.config.accessToken)
      .update(payload)
      .digest('hex')
    
    return signature === `sha256=${expectedSignature}`
  }

  async getAgentConfig(agentId: string): Promise<WhatsAppConfig | null> {
    try {
      const supabase = createClient()
      if (!supabase) return null

      const { data: channel, error } = await supabase
        .from('ai_agent_channels')
        .select('config')
        .eq('agent_id', agentId)
        .eq('channel_type', 'WHATSAPP_WEB')
        .eq('is_active', true)
        .single()

      if (error || !channel?.config) {
        console.error('Error fetching WhatsApp config:', error)
        return null
      }

      return {
        phoneNumberId: channel.config.phone_number_id || '',
        accessToken: channel.config.access_token || '',
        verifyToken: channel.config.verify_token || '',
        webhookUrl: channel.config.webhook_url || ''
      }
    } catch (error) {
      console.error('Error getting agent config:', error)
      return null
    }
  }

  async processIncomingMessage(messageData: any, agentId: string): Promise<void> {
    try {
      const supabase = createClient()
      if (!supabase) return

      // Extract message information
      const phoneNumber = messageData.from
      const messageText = messageData.text?.body || ''
      const messageId = messageData.id
      const timestamp = parseInt(messageData.timestamp) * 1000

      // Get agent configuration
      const agentConfig = await this.getAgentConfig(agentId)
      if (!agentConfig) {
        console.error('No WhatsApp config found for agent:', agentId)
        return
      }

      // Find or create contact
      const { data: contact, error: contactError } = await supabase
        .from('contacts')
        .select('*')
        .eq('phone', phoneNumber)
        .single()

      let contactId: string
      if (contactError || !contact) {
        // Create new contact
        const { data: newContact, error: createError } = await supabase
          .from('contacts')
          .insert({
            name: `WhatsApp ${phoneNumber}`,
            phone: phoneNumber,
            source: 'whatsapp',
            organization_id: messageData.metadata?.organization_id || 'default',
            created_by: '00000000-0000-0000-0000-000000000004',
            updated_by: '00000000-0000-0000-0000-000000000004',
          })
          .select()
          .single()

        if (createError) {
          console.error('Error creating contact:', createError)
          return
        }
        contactId = newContact.id
      } else {
        contactId = contact.id
      }

      // Create message record
      const { error: messageError } = await supabase
        .from('messages')
        .insert({
          organization_id: contact?.organization_id || 'default',
          contact_id: contactId,
          channel: 'WHATSAPP',
          direction: 'INBOUND',
          content: messageText,
          external_id: messageId,
          thread_id: phoneNumber,
          created_at: new Date(timestamp).toISOString(),
          created_by: null,
        })

      if (messageError) {
        console.error('Error creating message:', messageError)
        return
      }

      // Process with AI agent
      await this.processWithAI(agentId, messageText, phoneNumber, contactId)
    } catch (error) {
      console.error('Error processing incoming message:', error)
    }
  }

  private async processWithAI(agentId: string, messageText: string, phoneNumber: string, contactId: string): Promise<void> {
    try {
      const supabase = createClient()
      if (!supabase) return

      // Get agent configuration
      const { data: agent, error: agentError } = await supabase
        .from('ai_agents')
        .select('*')
        .eq('id', agentId)
        .single()

      if (agentError || !agent) {
        console.error('Error fetching agent:', agentError)
        return
      }

      // Generate AI response
      const aiResponse = await this.generateAIResponse(agent, messageText)

      // Send response via WhatsApp
      const result = await this.sendTextMessage(phoneNumber, aiResponse)
      
      if (result.success) {
        // Save outgoing message
        await supabase
          .from('messages')
          .insert({
            organization_id: agent.organization_id,
            contact_id: contactId,
            channel: 'WHATSAPP',
            direction: 'OUTBOUND',
            content: aiResponse,
            external_id: result.messageId,
            thread_id: phoneNumber,
            created_at: new Date().toISOString(),
            created_by: agent.user_id,
          })
      }
    } catch (error) {
      console.error('Error processing with AI:', error)
    }
  }

  private async generateAIResponse(agent: any, messageText: string): Promise<string> {
    // This is a simplified AI response generation
    // In a real implementation, you would integrate with your AI service
    
    const responses = [
      `Olá! Sou ${agent.name}, ${agent.role || 'seu assistente virtual'}. Como posso ajudá-lo hoje?`,
      `Obrigado pela sua mensagem! ${agent.opening_message || 'Estou aqui para ajudar.'}`,
      `Entendi sua pergunta: "${messageText}". Deixe-me verificar as informações para você.`,
      `Olá! Recebi sua mensagem e estou processando sua solicitação. Em breve retorno com uma resposta completa.`
    ]

    // Simple response selection based on message content
    if (messageText.toLowerCase().includes('olá') || messageText.toLowerCase().includes('oi')) {
      return responses[0]
    } else if (messageText.toLowerCase().includes('obrigado') || messageText.toLowerCase().includes('valeu')) {
      return responses[1]
    } else if (messageText.toLowerCase().includes('?')) {
      return responses[2]
    } else {
      return responses[3]
    }
  }
}
