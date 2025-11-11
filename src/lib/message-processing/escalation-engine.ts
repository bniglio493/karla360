/**
 * EscalationEngine - Handles escalation logic and human handoff
 * Manages when and how to escalate conversations from AI agents to humans
 */

import { createServiceClient } from '@/lib/supabase/server'
import { 
  ProcessedMessage, 
  EscalationDecision,
  MessageProcessingConfig 
} from '@/types/message-processing'
import { AIAgent } from '@/types/ai-agent'
import { ConversationStatus } from '@/types/conversation'

export class EscalationEngine {
  private config: MessageProcessingConfig
  private supabase: ReturnType<typeof createServiceClient>

  constructor(config?: Partial<MessageProcessingConfig>) {
    this.config = {
      max_processing_time_ms: 30000,
      escalation_keywords: [
        'falar com humano',
        'atendente',
        'supervisor',
        'reclamação',
        'problema',
        'não funciona',
        'cancelar',
        'devolução'
      ],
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
   * Check if conversation should be escalated
   */
  async checkEscalationTriggers(
    message: ProcessedMessage, 
    agent: AIAgent
  ): Promise<EscalationDecision> {
    try {
      // 1. Check AI insights
      if (message.ai_insights?.should_escalate) {
        return {
          should_escalate: true,
          reason: 'AI detected escalation need',
          priority: 'high'
        }
      }

      // 2. Check escalation keywords
      const keywordEscalation = this.checkEscalationKeywords(message.content)
      if (keywordEscalation.should_escalate) {
        return keywordEscalation
      }

      // 3. Check sentiment
      const sentimentEscalation = this.checkSentimentEscalation(message.ai_insights?.sentiment)
      if (sentimentEscalation.should_escalate) {
        return sentimentEscalation
      }

      // 4. Check conversation history
      const historyEscalation = await this.checkConversationHistory(message.contact_id)
      if (historyEscalation.should_escalate) {
        return historyEscalation
      }

      // 5. Check agent performance
      const performanceEscalation = await this.checkAgentPerformance(agent.id)
      if (performanceEscalation.should_escalate) {
        return performanceEscalation
      }

      // 6. Check working hours
      const workingHoursEscalation = this.checkWorkingHours()
      if (workingHoursEscalation.should_escalate) {
        return workingHoursEscalation
      }

      return {
        should_escalate: false,
        reason: 'No escalation triggers detected'
      }
    } catch (error) {
      console.error('Error checking escalation triggers:', error)
      return {
        should_escalate: true,
        reason: 'Error in escalation check - escalating for safety',
        priority: 'urgent'
      }
    }
  }

  /**
   * Escalate conversation to human
   */
  async escalateToHuman(
    conversationId: string, 
    reason: string,
    priority: 'low' | 'normal' | 'high' | 'urgent' = 'normal'
  ): Promise<void> {
    try {
      // 1. Update conversation status
      await this.supabase
        .from('conversations')
        .update({
          status: 'escalated',
          priority,
          updated_at: new Date().toISOString()
        })
        .eq('id', conversationId)

      // 2. Update the last message with escalation reason
      await this.supabase
        .from('messages')
        .update({
          escalation_reason: reason,
          transfer_timestamp: new Date().toISOString()
        })
        .eq('contact_id', (
          await this.supabase
            .from('conversations')
            .select('contact_id')
            .eq('id', conversationId)
            .single()
        ).data?.contact_id)
        .order('created_at', { ascending: false })
        .limit(1)

      // 3. Create escalation notification
      await this.createEscalationNotification(conversationId, reason, priority)

      // 4. Log escalation event
      await this.logEscalationEvent(conversationId, reason, priority)

      console.log(`Conversation ${conversationId} escalated to human: ${reason}`)
    } catch (error) {
      console.error('Error escalating conversation to human:', error)
      throw new Error(`Failed to escalate conversation: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Check escalation keywords in message content
   */
  private checkEscalationKeywords(content: string): EscalationDecision {
    const lowerContent = content.toLowerCase()
    
    for (const keyword of this.config.escalation_keywords) {
      if (lowerContent.includes(keyword.toLowerCase())) {
        return {
          should_escalate: true,
          reason: `Escalation keyword detected: "${keyword}"`,
          priority: this.getPriorityFromKeyword(keyword)
        }
      }
    }

    return { should_escalate: false }
  }

  /**
   * Check sentiment for escalation
   */
  private checkSentimentEscalation(sentiment?: 'positive' | 'neutral' | 'negative'): EscalationDecision {
    if (sentiment === 'negative') {
      return {
        should_escalate: true,
        reason: 'Negative sentiment detected',
        priority: 'high'
      }
    }

    return { should_escalate: false }
  }

  /**
   * Check conversation history for escalation patterns
   */
  private async checkConversationHistory(contactId: string): Promise<EscalationDecision> {
    try {
      // Check for recent escalations
      const { data: recentEscalations } = await this.supabase
        .from('messages')
        .select('escalation_reason, created_at')
        .eq('contact_id', contactId)
        .not('escalation_reason', 'is', null)
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()) // Last 24 hours
        .order('created_at', { ascending: false })

      if (recentEscalations && recentEscalations.length >= 2) {
        return {
          should_escalate: true,
          reason: 'Multiple recent escalations detected',
          priority: 'high'
        }
      }

      // Check for repeated failed attempts
      const { data: failedAttempts } = await this.supabase
        .from('messages')
        .select('content, created_at')
        .eq('contact_id', contactId)
        .eq('direction', 'INBOUND')
        .gte('created_at', new Date(Date.now() - 60 * 60 * 1000).toISOString()) // Last hour
        .order('created_at', { ascending: false })

      if (failedAttempts && failedAttempts.length >= this.config.max_attempts_before_escalation) {
        return {
          should_escalate: true,
          reason: 'Multiple failed attempts detected',
          priority: 'normal'
        }
      }

      return { should_escalate: false }
    } catch (error) {
      console.error('Error checking conversation history:', error)
      return { should_escalate: false }
    }
  }

  /**
   * Check agent performance for escalation
   */
  private async checkAgentPerformance(agentId: string): Promise<EscalationDecision> {
    try {
      // Check agent error rate
      const { data: recentMessages } = await this.supabase
        .from('messages')
        .select('ai_insights, created_at')
        .eq('agent_id', agentId)
        .gte('created_at', new Date(Date.now() - 60 * 60 * 1000).toISOString()) // Last hour
        .order('created_at', { ascending: false })

      if (recentMessages && recentMessages.length > 0) {
        const errorCount = recentMessages.filter(msg => 
          msg.ai_insights?.confidence && msg.ai_insights.confidence < 0.3
        ).length

        const errorRate = errorCount / recentMessages.length

        if (errorRate > 0.5) { // More than 50% errors
          return {
            should_escalate: true,
            reason: 'Agent performance below threshold',
            priority: 'high'
          }
        }
      }

      return { should_escalate: false }
    } catch (error) {
      console.error('Error checking agent performance:', error)
      return { should_escalate: false }
    }
  }

  /**
   * Check if escalation should happen based on working hours
   */
  private checkWorkingHours(): EscalationDecision {
    const now = new Date()
    const timezone = this.config.working_hours.timezone
    
    // Simple working hours check (would be more sophisticated in production)
    const currentHour = now.getHours()
    const startHour = parseInt(this.config.working_hours.start.split(':')[0])
    const endHour = parseInt(this.config.working_hours.end.split(':')[0])

    if (currentHour < startHour || currentHour >= endHour) {
      return {
        should_escalate: true,
        reason: 'Outside working hours - escalate to human',
        priority: 'normal'
      }
    }

    return { should_escalate: false }
  }

  /**
   * Get priority level from keyword
   */
  private getPriorityFromKeyword(keyword: string): 'low' | 'normal' | 'high' | 'urgent' {
    const urgentKeywords = ['reclamação', 'problema', 'não funciona', 'cancelar']
    const highKeywords = ['supervisor', 'atendente', 'falar com humano']
    
    if (urgentKeywords.includes(keyword.toLowerCase())) {
      return 'urgent'
    }
    if (highKeywords.includes(keyword.toLowerCase())) {
      return 'high'
    }
    
    return 'normal'
  }

  /**
   * Create escalation notification
   */
  private async createEscalationNotification(
    conversationId: string,
    reason: string,
    priority: string
  ): Promise<void> {
    try {
      // This would integrate with your notification system
      // For now, we'll just log it
      console.log(`ESCALATION NOTIFICATION: Conversation ${conversationId} escalated - ${reason} (Priority: ${priority})`)
      
      // In a real implementation, you might:
      // - Send email to supervisors
      // - Create Slack notification
      // - Update dashboard
      // - Send push notification
    } catch (error) {
      console.error('Error creating escalation notification:', error)
    }
  }

  /**
   * Log escalation event
   */
  private async logEscalationEvent(
    conversationId: string,
    reason: string,
    priority: string
  ): Promise<void> {
    try {
      // This would log to your analytics/monitoring system
      console.log(`ESCALATION LOG: ${new Date().toISOString()} - Conversation ${conversationId} - ${reason} - ${priority}`)
    } catch (error) {
      console.error('Error logging escalation event:', error)
    }
  }

  /**
   * Get escalation statistics
   */
  async getEscalationStats(organizationId: string, timeRange: string = '24h'): Promise<{
    total_escalations: number
    escalation_rate: number
    top_reasons: Array<{ reason: string; count: number }>
    by_priority: Record<string, number>
  }> {
    try {
      const timeRangeMs = this.getTimeRangeMs(timeRange)
      const startTime = new Date(Date.now() - timeRangeMs).toISOString()

      const { data: escalations } = await this.supabase
        .from('messages')
        .select('escalation_reason, created_at')
        .not('escalation_reason', 'is', null)
        .gte('created_at', startTime)
        .eq('organization_id', organizationId)

      const totalEscalations = escalations?.length || 0
      
      // Calculate escalation rate (would need total messages for accurate rate)
      const escalationRate = totalEscalations > 0 ? (totalEscalations / 100) : 0 // Placeholder

      // Group by reason
      const reasonCounts: Record<string, number> = {}
      escalations?.forEach(escalation => {
        const reason = escalation.escalation_reason || 'Unknown'
        reasonCounts[reason] = (reasonCounts[reason] || 0) + 1
      })

      const topReasons = Object.entries(reasonCounts)
        .map(([reason, count]) => ({ reason, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)

      return {
        total_escalations: totalEscalations,
        escalation_rate: escalationRate,
        top_reasons: topReasons,
        by_priority: {} // Would be calculated from priority data
      }
    } catch (error) {
      console.error('Error getting escalation stats:', error)
      return {
        total_escalations: 0,
        escalation_rate: 0,
        top_reasons: [],
        by_priority: {}
      }
    }
  }

  /**
   * Get time range in milliseconds
   */
  private getTimeRangeMs(timeRange: string): number {
    switch (timeRange) {
      case '1h': return 60 * 60 * 1000
      case '24h': return 24 * 60 * 60 * 1000
      case '7d': return 7 * 24 * 60 * 60 * 1000
      case '30d': return 30 * 24 * 60 * 60 * 1000
      default: return 24 * 60 * 60 * 1000
    }
  }
}

