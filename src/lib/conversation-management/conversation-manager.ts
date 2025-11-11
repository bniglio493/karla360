/**
 * ConversationManager - Unified conversation management
 * Handles conversation state, filtering, and real-time updates
 */

import { createServiceClient } from '@/lib/supabase/server'
import { 
  Conversation, 
  ConversationWithContext, 
  ConversationFilters, 
  ConversationUpdate,
  ConversationStats 
} from '@/types/conversation'
import { ConversationStatus } from '@/types/conversation'

export class ConversationManager {
  private supabase: ReturnType<typeof createServiceClient>

  constructor() {
    this.supabase = createServiceClient()
  }

  /**
   * Get conversations with agent context
   */
  async getConversationsWithAgentContext(
    filters: ConversationFilters = {}
  ): Promise<ConversationWithContext[]> {
    try {
      const {
        organization_id,
        status,
        agent_id,
        priority,
        tags,
        search,
        limit = 50,
        offset = 0
      } = filters

      // Build query
      let query = this.supabase
        .from('conversations')
        .select(`
          id,
          contact_id,
          agent_id,
          status,
          priority,
          tags,
          last_activity,
          created_at,
          updated_at,
          contacts!inner(
            id,
            name,
            phone,
            email,
            avatar_url,
            organization_id
          ),
          ai_agents(
            id,
            name,
            avatar_url,
            role
          )
        `)

      // Apply filters
      if (organization_id) {
        query = query.eq('contacts.organization_id', organization_id)
      }
      if (status) {
        query = query.eq('status', status)
      }
      if (agent_id) {
        query = query.eq('agent_id', agent_id)
      }
      if (priority) {
        query = query.eq('priority', priority)
      }
      if (tags && tags.length > 0) {
        query = query.overlaps('tags', tags)
      }

      // Apply search
      if (search) {
        query = query.or(`contacts.name.ilike.%${search}%,contacts.phone.ilike.%${search}%`)
      }

      // Apply pagination and ordering
      query = query
        .order('last_activity', { ascending: false })
        .range(offset, offset + limit - 1)

      const { data: conversations, error } = await query

      if (error) {
        console.error('Error fetching conversations:', error)
        throw new Error(`Failed to fetch conversations: ${error.message}`)
      }

      // Enrich with last message and unread count
      const enrichedConversations = await Promise.all(
        (conversations || []).map(async (conv) => {
          const [lastMessage, unreadCount] = await Promise.all([
            this.getLastMessage(conv.contact_id),
            this.getUnreadCount(conv.contact_id)
          ])

          return {
            ...conv,
            contact: conv.contacts,
            agent: conv.ai_agents,
            last_message: lastMessage,
            unread_count: unreadCount
          } as ConversationWithContext
        })
      )

      return enrichedConversations
    } catch (error) {
      console.error('Error in getConversationsWithAgentContext:', error)
      throw error
    }
  }

  /**
   * Update conversation status
   */
  async updateConversationStatus(
    conversationId: string,
    status: ConversationStatus,
    updatedBy: string
  ): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('conversations')
        .update({
          status,
          updated_at: new Date().toISOString(),
          updated_by: updatedBy
        })
        .eq('id', conversationId)

      if (error) {
        console.error('Error updating conversation status:', error)
        throw new Error(`Failed to update conversation status: ${error.message}`)
      }

      console.log(`Conversation ${conversationId} status updated to ${status}`)
    } catch (error) {
      console.error('Error in updateConversationStatus:', error)
      throw error
    }
  }

  /**
   * Mark conversation as AI transferred
   */
  async markAsAITransferred(
    conversationId: string,
    agentId: string,
    updatedBy: string
  ): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('conversations')
        .update({
          agent_id: agentId,
          status: 'ai_handling',
          updated_at: new Date().toISOString(),
          updated_by: updatedBy
        })
        .eq('id', conversationId)

      if (error) {
        console.error('Error marking conversation as AI transferred:', error)
        throw new Error(`Failed to mark conversation as AI transferred: ${error.message}`)
      }

      console.log(`Conversation ${conversationId} marked as AI transferred to agent ${agentId}`)
    } catch (error) {
      console.error('Error in markAsAITransferred:', error)
      throw error
    }
  }

  /**
   * Update conversation
   */
  async updateConversation(
    conversationId: string,
    updates: ConversationUpdate,
    updatedBy: string
  ): Promise<Conversation> {
    try {
      const updateData = {
        ...updates,
        updated_at: new Date().toISOString(),
        updated_by: updatedBy
      }

      const { data, error } = await this.supabase
        .from('conversations')
        .update(updateData)
        .eq('id', conversationId)
        .select()
        .single()

      if (error) {
        console.error('Error updating conversation:', error)
        throw new Error(`Failed to update conversation: ${error.message}`)
      }

      return data
    } catch (error) {
      console.error('Error in updateConversation:', error)
      throw error
    }
  }

  /**
   * Get conversation by ID
   */
  async getConversationById(conversationId: string): Promise<ConversationWithContext | null> {
    try {
      const { data: conversation, error } = await this.supabase
        .from('conversations')
        .select(`
          id,
          contact_id,
          agent_id,
          status,
          priority,
          tags,
          last_activity,
          created_at,
          updated_at,
          contacts!inner(
            id,
            name,
            phone,
            email,
            avatar_url,
            organization_id
          ),
          ai_agents(
            id,
            name,
            avatar_url,
            role
          )
        `)
        .eq('id', conversationId)
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          return null // Conversation not found
        }
        console.error('Error fetching conversation:', error)
        throw new Error(`Failed to fetch conversation: ${error.message}`)
      }

      // Enrich with last message and unread count
      const [lastMessage, unreadCount] = await Promise.all([
        this.getLastMessage(conversation.contact_id),
        this.getUnreadCount(conversation.contact_id)
      ])

      return {
        ...conversation,
        contact: conversation.contacts,
        agent: conversation.ai_agents,
        last_message: lastMessage,
        unread_count: unreadCount
      } as ConversationWithContext
    } catch (error) {
      console.error('Error in getConversationById:', error)
      throw error
    }
  }

  /**
   * Get conversations by agent
   */
  async getConversationsByAgent(agentId: string): Promise<ConversationWithContext[]> {
    try {
      const { data: conversations, error } = await this.supabase
        .from('conversations')
        .select(`
          id,
          contact_id,
          agent_id,
          status,
          priority,
          tags,
          last_activity,
          created_at,
          updated_at,
          contacts!inner(
            id,
            name,
            phone,
            email,
            avatar_url,
            organization_id
          ),
          ai_agents(
            id,
            name,
            avatar_url,
            role
          )
        `)
        .eq('agent_id', agentId)
        .order('last_activity', { ascending: false })

      if (error) {
        console.error('Error fetching conversations by agent:', error)
        throw new Error(`Failed to fetch conversations by agent: ${error.message}`)
      }

      // Enrich with last message and unread count
      const enrichedConversations = await Promise.all(
        (conversations || []).map(async (conv) => {
          const [lastMessage, unreadCount] = await Promise.all([
            this.getLastMessage(conv.contact_id),
            this.getUnreadCount(conv.contact_id)
          ])

          return {
            ...conv,
            contact: conv.contacts,
            agent: conv.ai_agents,
            last_message: lastMessage,
            unread_count: unreadCount
          } as ConversationWithContext
        })
      )

      return enrichedConversations
    } catch (error) {
      console.error('Error in getConversationsByAgent:', error)
      throw error
    }
  }

  /**
   * Get conversation statistics
   */
  async getConversationStats(organizationId: string): Promise<ConversationStats> {
    try {
      // Get total conversations
      const { count: total, error: totalError } = await this.supabase
        .from('conversations')
        .select('*', { count: 'exact', head: true })
        .eq('contacts.organization_id', organizationId)

      if (totalError) {
        console.error('Error getting total conversations:', totalError)
        throw new Error(`Failed to get total conversations: ${totalError.message}`)
      }

      // Get conversations by status
      const { data: statusData, error: statusError } = await this.supabase
        .from('conversations')
        .select('status')
        .eq('contacts.organization_id', organizationId)

      if (statusError) {
        console.error('Error getting conversations by status:', statusError)
        throw new Error(`Failed to get conversations by status: ${statusError.message}`)
      }

      // Get conversations by priority
      const { data: priorityData, error: priorityError } = await this.supabase
        .from('conversations')
        .select('priority')
        .eq('contacts.organization_id', organizationId)

      if (priorityError) {
        console.error('Error getting conversations by priority:', priorityError)
        throw new Error(`Failed to get conversations by priority: ${priorityError.message}`)
      }

      // Get conversations by agent
      const { data: agentData, error: agentError } = await this.supabase
        .from('conversations')
        .select(`
          agent_id,
          ai_agents!inner(name)
        `)
        .eq('contacts.organization_id', organizationId)
        .not('agent_id', 'is', null)

      if (agentError) {
        console.error('Error getting conversations by agent:', agentError)
        throw new Error(`Failed to get conversations by agent: ${agentError.message}`)
      }

      // Process status data
      const statusCounts = (statusData || []).reduce((acc, conv) => {
        acc[conv.status] = (acc[conv.status] || 0) + 1
        return acc
      }, {} as Record<string, number>)

      // Process priority data
      const priorityCounts = (priorityData || []).reduce((acc, conv) => {
        acc[conv.priority] = (acc[conv.priority] || 0) + 1
        return acc
      }, {} as Record<string, number>)

      // Process agent data
      const agentCounts = (agentData || []).reduce((acc, conv) => {
        const agentName = conv.ai_agents?.name || 'Unknown'
        const existing = acc.find(item => item.agent_id === conv.agent_id)
        if (existing) {
          existing.count++
        } else {
          acc.push({
            agent_id: conv.agent_id!,
            agent_name: agentName,
            count: 1
          })
        }
        return acc
      }, [] as Array<{ agent_id: string; agent_name: string; count: number }>)

      return {
        total: total || 0,
        ai_handling: statusCounts.ai_handling || 0,
        human_handling: statusCounts.human_handling || 0,
        escalated: statusCounts.escalated || 0,
        closed: statusCounts.closed || 0,
        by_priority: {
          low: priorityCounts.low || 0,
          normal: priorityCounts.normal || 0,
          high: priorityCounts.high || 0,
          urgent: priorityCounts.urgent || 0
        },
        by_agent: agentCounts.sort((a, b) => b.count - a.count)
      }
    } catch (error) {
      console.error('Error in getConversationStats:', error)
      throw error
    }
  }

  /**
   * Create new conversation
   */
  async createConversation(
    contactId: string,
    agentId: string | null,
    createdBy: string,
    priority: 'low' | 'normal' | 'high' | 'urgent' = 'normal'
  ): Promise<Conversation> {
    try {
      const { data, error } = await this.supabase
        .from('conversations')
        .insert({
          contact_id: contactId,
          agent_id: agentId,
          status: agentId ? 'ai_handling' : 'human_handling',
          priority,
          created_by: createdBy,
          updated_by: createdBy
        })
        .select()
        .single()

      if (error) {
        console.error('Error creating conversation:', error)
        throw new Error(`Failed to create conversation: ${error.message}`)
      }

      return data
    } catch (error) {
      console.error('Error in createConversation:', error)
      throw error
    }
  }

  /**
   * Get last message for a contact
   */
  private async getLastMessage(contactId: string) {
    try {
      const { data, error } = await this.supabase
        .from('messages')
        .select('content, created_at, direction')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching last message:', error)
      }

      return data || null
    } catch (error) {
      console.error('Error in getLastMessage:', error)
      return null
    }
  }

  /**
   * Get unread count for a contact
   */
  private async getUnreadCount(contactId: string): Promise<number> {
    try {
      const { count, error } = await this.supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('contact_id', contactId)
        .eq('direction', 'INBOUND')
        .eq('status', 'DELIVERED')

      if (error) {
        console.error('Error fetching unread count:', error)
        return 0
      }

      return count || 0
    } catch (error) {
      console.error('Error in getUnreadCount:', error)
      return 0
    }
  }
}

