/**
 * Types for AI agent routing and management
 */

import { AIAgent, ChannelType } from './ai-agent'
import { ConversationStatus, PriorityLevel } from './conversation'

export interface AgentRouterConfig {
  load_balancing_strategy: 'round_robin' | 'least_busy' | 'random'
  max_concurrent_conversations: number
  escalation_timeout_minutes: number
  working_hours: {
    start: string
    end: string
    timezone: string
  }
}

export interface AgentAvailability {
  agent_id: string
  is_available: boolean
  current_conversations: number
  max_conversations: number
  last_activity?: string
  processing_stats: {
    messages_processed: number
    average_response_time_ms: number
    success_rate: number
  }
}

export interface RoutingDecision {
  agent_id: string | null
  reason: string
  confidence: number
  fallback_agent_id?: string
}

export interface AgentWorkload {
  agent_id: string
  active_conversations: number
  queued_messages: number
  processing_time_ms: number
  last_activity: string
  status: 'idle' | 'busy' | 'overloaded' | 'offline'
}

export interface ChannelRouting {
  channel_type: ChannelType
  preferred_agents: string[]
  fallback_agents: string[]
  escalation_agents: string[]
  is_active: boolean
}

export interface AgentPerformance {
  agent_id: string
  period: 'hour' | 'day' | 'week' | 'month'
  metrics: {
    messages_processed: number
    average_response_time_ms: number
    escalation_rate: number
    success_rate: number
    customer_satisfaction?: number
  }
  trends: {
    messages_processed_trend: 'up' | 'down' | 'stable'
    response_time_trend: 'up' | 'down' | 'stable'
    escalation_rate_trend: 'up' | 'down' | 'stable'
  }
}

export interface AgentAssignment {
  conversation_id: string
  agent_id: string
  assigned_at: string
  assigned_by: string
  reason: 'automatic' | 'manual' | 'escalation' | 'load_balancing'
  priority: PriorityLevel
}

export interface AgentTransfer {
  conversation_id: string
  from_agent_id?: string
  to_agent_id: string
  reason: string
  transferred_at: string
  transferred_by: string
  notes?: string
}

export interface AgentStatus {
  agent_id: string
  is_online: boolean
  is_processing: boolean
  current_conversations: number
  max_conversations: number
  last_activity: string
  status_message?: string
  error_count: number
  last_error?: string
}

