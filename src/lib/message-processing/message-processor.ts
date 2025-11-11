/**
 * MessageProcessor - Core message processing logic
 * Handles incoming and outgoing messages with AI agent integration
 */

import { createServiceClient } from '@/lib/supabase/server'
import { 
  IncomingMessage, 
  ProcessedMessage, 
  OutgoingMessage, 
  AIInsights,
  MessageProcessingConfig 
} from '@/types/message-processing'
import { ChannelType } from '@/types/ai-agent'

export class MessageProcessor {
  private config: MessageProcessingConfig
  private supabase: ReturnType<typeof createServiceClient>

  constructor(config?: Partial<MessageProcessingConfig>) {
    this.config = {
      max_processing_time_ms: 30000, // 30 seconds
      escalation_keywords: ['falar com humano', 'atendente', 'supervisor', 'reclamação'],
      escalation_sentiment_threshold: -0.5,
      max_attempts_before_escalation: 3,
      working_hours: {
        start: '08:00',
        end: '18:00',
        timezone: 'America/Sao_Paulo'
      },
      ...config
    }
    this.supabase = createServiceClient()
  }

  /**
   * Process an incoming message
   */
  async processIncomingMessage(message: IncomingMessage): Promise<ProcessedMessage> {
    try {
      // 1. Validate message
      this.validateMessage(message)

      // 2. Extract metadata and context
      const metadata = await this.extractMessageMetadata(message)

      // 3. Generate AI insights
      const aiInsights = await this.generateAIInsights(message)

      // 4. Create processed message
      const processedMessage: ProcessedMessage = {
        id: message.id,
        content: message.content,
        channel: message.channel,
        contact_id: message.contact_id,
        agent_id: metadata.assigned_agent_id,
        ai_insights: aiInsights,
        escalation_reason: aiInsights.should_escalate ? 'AI detected escalation need' : undefined,
        transfer_timestamp: aiInsights.should_escalate ? new Date().toISOString() : undefined,
        created_at: message.created_at
      }

      return processedMessage
    } catch (error) {
      console.error('Error processing incoming message:', error)
      throw new Error(`Failed to process message: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Process an outgoing message
   */
  async processOutgoingMessage(message: OutgoingMessage): Promise<ProcessedMessage> {
    try {
      // 1. Validate outgoing message
      this.validateOutgoingMessage(message)

      // 2. Create processed message
      const processedMessage: ProcessedMessage = {
        id: crypto.randomUUID(),
        content: message.content,
        channel: message.channel,
        contact_id: message.contact_id,
        agent_id: message.agent_id,
        created_at: new Date().toISOString()
      }

      return processedMessage
    } catch (error) {
      console.error('Error processing outgoing message:', error)
      throw new Error(`Failed to process outgoing message: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Validate incoming message
   */
  private validateMessage(message: IncomingMessage): void {
    if (!message.id) {
      throw new Error('Message ID is required')
    }
    if (!message.content || message.content.trim().length === 0) {
      throw new Error('Message content is required')
    }
    if (!message.contact_id) {
      throw new Error('Contact ID is required')
    }
    if (!message.channel) {
      throw new Error('Channel is required')
    }
  }

  /**
   * Validate outgoing message
   */
  private validateOutgoingMessage(message: OutgoingMessage): void {
    if (!message.content || message.content.trim().length === 0) {
      throw new Error('Message content is required')
    }
    if (!message.contact_id) {
      throw new Error('Contact ID is required')
    }
    if (!message.channel) {
      throw new Error('Channel is required')
    }
  }

  /**
   * Extract metadata from message
   */
  private async extractMessageMetadata(message: IncomingMessage): Promise<Record<string, any>> {
    const metadata: Record<string, any> = {
      external_id: message.external_id,
      thread_id: message.thread_id,
      ...message.metadata
    }

    // Try to find an active agent for this channel
    try {
      const { data: activeAgent } = await this.supabase
        .from('ai_agent_channels')
        .select('agent_id')
        .eq('channel_type', message.channel)
        .eq('is_active', true)
        .eq('is_processing', false)
        .order('last_activity', { ascending: true })
        .limit(1)
        .single()

      metadata.assigned_agent_id = activeAgent?.agent_id
    } catch (error) {
      console.warn('No active agent found for channel:', message.channel)
      metadata.assigned_agent_id = null
    }

    return metadata
  }

  /**
   * Generate AI insights for the message
   */
  private async generateAIInsights(message: IncomingMessage): Promise<AIInsights> {
    const startTime = Date.now()
    
    try {
      // Basic sentiment analysis (simplified)
      const sentiment = this.analyzeSentiment(message.content)
      
      // Check for escalation keywords
      const shouldEscalate = this.shouldEscalateMessage(message.content, sentiment)
      
      // Extract keywords
      const keywords = this.extractKeywords(message.content)
      
      // Basic intent detection
      const intent = this.detectIntent(message.content)
      
      const processingTime = Date.now() - startTime

      return {
        confidence: 0.8, // Placeholder - would be calculated by actual AI
        intent,
        sentiment,
        should_escalate: shouldEscalate,
        keywords,
        processing_time_ms: processingTime
      }
    } catch (error) {
      console.error('Error generating AI insights:', error)
      return {
        confidence: 0.0,
        intent: 'unknown',
        should_escalate: true, // Escalate on error
        processing_time_ms: Date.now() - startTime
      }
    }
  }

  /**
   * Simple sentiment analysis
   */
  private analyzeSentiment(content: string): 'positive' | 'neutral' | 'negative' {
    const positiveWords = ['obrigado', 'obrigada', 'perfeito', 'excelente', 'ótimo', 'bom', 'legal']
    const negativeWords = ['ruim', 'péssimo', 'terrível', 'reclamação', 'problema', 'erro', 'não funciona']
    
    const lowerContent = content.toLowerCase()
    const positiveCount = positiveWords.filter(word => lowerContent.includes(word)).length
    const negativeCount = negativeWords.filter(word => lowerContent.includes(word)).length
    
    if (positiveCount > negativeCount) return 'positive'
    if (negativeCount > positiveCount) return 'negative'
    return 'neutral'
  }

  /**
   * Check if message should be escalated
   */
  private shouldEscalateMessage(content: string, sentiment: 'positive' | 'neutral' | 'negative'): boolean {
    // Check for escalation keywords
    const hasEscalationKeywords = this.config.escalation_keywords.some(keyword => 
      content.toLowerCase().includes(keyword.toLowerCase())
    )
    
    // Check sentiment threshold
    const isNegativeSentiment = sentiment === 'negative'
    
    return hasEscalationKeywords || isNegativeSentiment
  }

  /**
   * Extract keywords from content
   */
  private extractKeywords(content: string): string[] {
    // Simple keyword extraction (would be improved with NLP)
    const words = content.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3)
    
    // Remove common stop words
    const stopWords = ['para', 'com', 'que', 'uma', 'dos', 'das', 'pelo', 'pela', 'este', 'esta']
    return words.filter(word => !stopWords.includes(word)).slice(0, 10)
  }

  /**
   * Detect intent from content
   */
  private detectIntent(content: string): string {
    const lowerContent = content.toLowerCase()
    
    if (lowerContent.includes('preço') || lowerContent.includes('valor') || lowerContent.includes('custo')) {
      return 'pricing_inquiry'
    }
    if (lowerContent.includes('agendamento') || lowerContent.includes('marcar') || lowerContent.includes('horário')) {
      return 'scheduling'
    }
    if (lowerContent.includes('problema') || lowerContent.includes('erro') || lowerContent.includes('não funciona')) {
      return 'technical_support'
    }
    if (lowerContent.includes('informação') || lowerContent.includes('dúvida') || lowerContent.includes('pergunta')) {
      return 'information_request'
    }
    if (lowerContent.includes('reclamação') || lowerContent.includes('insatisfeito')) {
      return 'complaint'
    }
    
    return 'general_inquiry'
  }
}

