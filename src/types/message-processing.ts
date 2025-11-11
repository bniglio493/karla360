/**
 * Types for message processing and AI agent integration
 */

import { ChannelType } from './ai-agent'

export interface ProcessedMessage {
  id: string
  content: string
  channel: ChannelType
  contact_id: string
  agent_id?: string
  ai_insights?: AIInsights
  escalation_reason?: string
  transfer_timestamp?: string
  created_at: string
}

export interface IncomingMessage {
  id: string
  content: string
  channel: ChannelType
  contact_id: string
  external_id?: string
  thread_id?: string
  metadata?: Record<string, any>
  created_at: string
}

export interface OutgoingMessage {
  content: string
  channel: ChannelType
  contact_id: string
  agent_id?: string
  thread_id?: string
  metadata?: Record<string, any>
}

export interface AIInsights {
  confidence: number
  intent: string
  sentiment?: 'positive' | 'neutral' | 'negative'
  should_escalate: boolean
  suggested_response?: string
  keywords?: string[]
  entities?: Array<{
    type: string
    value: string
    confidence: number
  }>
  processing_time_ms?: number
}

export interface AgentResponse {
  content: string
  confidence: number
  should_escalate: boolean
  escalation_reason?: string
  processing_time_ms: number
  metadata?: Record<string, any>
}

export interface EscalationDecision {
  should_escalate: boolean
  reason?: string
  priority?: 'low' | 'normal' | 'high' | 'urgent'
  suggested_agent?: string
}

export interface MessageProcessingConfig {
  max_processing_time_ms: number
  escalation_keywords: string[]
  escalation_sentiment_threshold: number
  max_attempts_before_escalation: number
  working_hours: {
    start: string
    end: string
    timezone: string
  }
}

export interface ProcessingStats {
  messages_processed: number
  average_processing_time_ms: number
  escalation_rate: number
  success_rate: number
  last_activity: string
  errors: Array<{
    message: string
    timestamp: string
    count: number
  }>
}

