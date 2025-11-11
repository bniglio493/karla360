/**
 * Types for conversation management and AI agent integration
 */

export interface Conversation {
  id: string
  contact_id: string
  agent_id?: string | null
  status: ConversationStatus
  priority: PriorityLevel
  tags: string[]
  last_activity: string
  created_at: string
  updated_at: string
  created_by: string
  updated_by: string
}

export type ConversationStatus = 'ai_handling' | 'human_handling' | 'closed' | 'escalated'
export type PriorityLevel = 'low' | 'normal' | 'high' | 'urgent'

export interface ConversationWithContext extends Conversation {
  contact: {
    id: string
    name: string
    phone: string
    email?: string
    avatar_url?: string
  }
  agent?: {
    id: string
    name: string
    avatar_url?: string
    role?: string
  }
  last_message?: {
    content: string
    created_at: string
    direction: 'INBOUND' | 'OUTBOUND'
  }
  unread_count: number
}

export interface ConversationFilters {
  organization_id?: string
  status?: ConversationStatus
  agent_id?: string
  priority?: PriorityLevel
  tags?: string[]
  search?: string
  limit?: number
  offset?: number
}

export interface ConversationUpdate {
  status?: ConversationStatus
  priority?: PriorityLevel
  tags?: string[]
  agent_id?: string | null
}

export interface ConversationStats {
  total: number
  ai_handling: number
  human_handling: number
  escalated: number
  closed: number
  by_priority: {
    low: number
    normal: number
    high: number
    urgent: number
  }
  by_agent: Array<{
    agent_id: string
    agent_name: string
    count: number
  }>
}

