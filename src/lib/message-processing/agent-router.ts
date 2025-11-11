/**
 * AgentRouter - Routes messages to appropriate AI agents
 * Handles agent selection, load balancing, and escalation decisions
 */

import { createServiceClient } from '@/lib/supabase/server'
import { 
  ProcessedMessage, 
  AgentResponse, 
  EscalationDecision,
  AgentRouterConfig 
} from '@/types/message-processing'
import { 
  AIAgent, 
  ChannelType 
} from '@/types/ai-agent'
import { 
  RoutingDecision, 
  AgentAvailability, 
  AgentWorkload,
  AgentRouterConfig as RouterConfig
} from '@/types/agent-routing'

export class AgentRouter {
  private config: RouterConfig
  private supabase: ReturnType<typeof createServiceClient>

  constructor(config?: Partial<RouterConfig>) {
    this.config = {
      load_balancing_strategy: 'least_busy',
      max_concurrent_conversations: 10,
      escalation_timeout_minutes: 30,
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
   * Find an active agent for the given channel and organization
   */
  async findActiveAgent(
    channel: ChannelType, 
    organizationId: string
  ): Promise<AIAgent | null> {
    try {
      const { data: agents, error } = await this.supabase
        .from('ai_agent_channels')
        .select(`
          agent_id,
          channel_type,
          is_active,
          is_processing,
          last_activity,
          processing_stats,
          ai_agents!inner(
            id,
            name,
            avatar_url,
            role,
            is_active,
            organization_id
          )
        `)
        .eq('channel_type', channel)
        .eq('is_active', true)
        .eq('ai_agents.organization_id', organizationId)
        .eq('ai_agents.is_active', true)

      if (error) {
        console.error('Error fetching agents:', error)
        return null
      }

      if (!agents || agents.length === 0) {
        console.log(`No active agents found for channel ${channel}`)
        return null
      }

      // Apply load balancing strategy
      const selectedAgent = this.selectAgent(agents)
      return selectedAgent?.ai_agents as AIAgent || null
    } catch (error) {
      console.error('Error finding active agent:', error)
      return null
    }
  }

  /**
   * Check if message should be escalated to human
   */
  async shouldEscalateToHuman(
    message: ProcessedMessage, 
    agent: AIAgent
  ): Promise<boolean> {
    try {
      // Check AI insights
      if (message.ai_insights?.should_escalate) {
        return true
      }

      // Check escalation keywords
      const escalationKeywords = [
        'falar com humano',
        'atendente',
        'supervisor',
        'reclamação',
        'problema',
        'não funciona'
      ]

      const hasEscalationKeywords = escalationKeywords.some(keyword =>
        message.content.toLowerCase().includes(keyword.toLowerCase())
      )

      if (hasEscalationKeywords) {
        return true
      }

      // Check conversation history for escalation patterns
      const shouldEscalateFromHistory = await this.checkEscalationHistory(message.contact_id)
      if (shouldEscalateFromHistory) {
        return true
      }

      // Check agent workload
      const agentWorkload = await this.getAgentWorkload(agent.id)
      if (agentWorkload.status === 'overloaded') {
        return true
      }

      return false
    } catch (error) {
      console.error('Error checking escalation:', error)
      return true // Escalate on error
    }
  }

  /**
   * Process agent response
   */
  async processAgentResponse(response: AgentResponse): Promise<ProcessedMessage> {
    try {
      // Create processed message from agent response
      const processedMessage: ProcessedMessage = {
        id: crypto.randomUUID(),
        content: response.content,
        channel: 'WHATSAPP' as ChannelType, // Default channel
        contact_id: '', // Will be set by caller
        agent_id: '', // Will be set by caller
        ai_insights: {
          confidence: response.confidence,
          should_escalate: response.should_escalate,
          suggested_response: response.suggested_response,
          processing_time_ms: response.processing_time_ms
        },
        escalation_reason: response.escalation_reason,
        created_at: new Date().toISOString()
      }

      return processedMessage
    } catch (error) {
      console.error('Error processing agent response:', error)
      throw new Error(`Failed to process agent response: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Get routing decision for a message
   */
  async getRoutingDecision(
    message: ProcessedMessage,
    organizationId: string
  ): Promise<RoutingDecision> {
    try {
      // Find available agents
      const agent = await this.findActiveAgent('WHATSAPP' as ChannelType, organizationId)
      
      if (!agent) {
        return {
          agent_id: null,
          reason: 'No active agents available',
          confidence: 0.0
        }
      }

      // Check if agent should handle this message
      const shouldEscalate = await this.shouldEscalateToHuman(message, agent)
      
      if (shouldEscalate) {
        return {
          agent_id: null,
          reason: 'Message requires human intervention',
          confidence: 0.9
        }
      }

      return {
        agent_id: agent.id,
        reason: 'Agent available and suitable',
        confidence: 0.8
      }
    } catch (error) {
      console.error('Error getting routing decision:', error)
      return {
        agent_id: null,
        reason: 'Error in routing decision',
        confidence: 0.0
      }
    }
  }

  /**
   * Select agent based on load balancing strategy
   */
  private selectAgent(agents: any[]): any {
    switch (this.config.load_balancing_strategy) {
      case 'round_robin':
        return this.selectAgentRoundRobin(agents)
      case 'least_busy':
        return this.selectAgentLeastBusy(agents)
      case 'random':
        return this.selectAgentRandom(agents)
      default:
        return this.selectAgentLeastBusy(agents)
    }
  }

  /**
   * Round robin agent selection
   */
  private selectAgentRoundRobin(agents: any[]): any {
    // Simple round robin - select agent with oldest last_activity
    return agents.sort((a, b) => 
      new Date(a.last_activity || 0).getTime() - new Date(b.last_activity || 0).getTime()
    )[0]
  }

  /**
   * Least busy agent selection
   */
  private selectAgentLeastBusy(agents: any[]): any {
    return agents
      .filter(agent => !agent.is_processing)
      .sort((a, b) => {
        const aStats = a.processing_stats || {}
        const bStats = b.processing_stats || {}
        const aLoad = aStats.active_conversations || 0
        const bLoad = bStats.active_conversations || 0
        return aLoad - bLoad
      })[0]
  }

  /**
   * Random agent selection
   */
  private selectAgentRandom(agents: any[]): any {
    const availableAgents = agents.filter(agent => !agent.is_processing)
    if (availableAgents.length === 0) return agents[0]
    
    const randomIndex = Math.floor(Math.random() * availableAgents.length)
    return availableAgents[randomIndex]
  }

  /**
   * Check escalation history for contact
   */
  private async checkEscalationHistory(contactId: string): Promise<boolean> {
    try {
      const { data: messages } = await this.supabase
        .from('messages')
        .select('escalation_reason')
        .eq('contact_id', contactId)
        .not('escalation_reason', 'is', null)
        .order('created_at', { ascending: false })
        .limit(5)

      // If more than 2 escalations in recent messages, escalate
      return (messages?.length || 0) > 2
    } catch (error) {
      console.error('Error checking escalation history:', error)
      return false
    }
  }

  /**
   * Get agent workload
   */
  private async getAgentWorkload(agentId: string): Promise<AgentWorkload> {
    try {
      const { data: conversations } = await this.supabase
        .from('conversations')
        .select('id, last_activity')
        .eq('agent_id', agentId)
        .eq('status', 'ai_handling')

      const activeConversations = conversations?.length || 0
      const isOverloaded = activeConversations >= this.config.max_concurrent_conversations

      return {
        agent_id: agentId,
        active_conversations: activeConversations,
        queued_messages: 0, // Would be calculated from message queue
        processing_time_ms: 0, // Would be calculated from processing stats
        last_activity: conversations?.[0]?.last_activity || new Date().toISOString(),
        status: isOverloaded ? 'overloaded' : activeConversations > 0 ? 'busy' : 'idle'
      }
    } catch (error) {
      console.error('Error getting agent workload:', error)
      return {
        agent_id: agentId,
        active_conversations: 0,
        queued_messages: 0,
        processing_time_ms: 0,
        last_activity: new Date().toISOString(),
        status: 'offline'
      }
    }
  }

  /**
   * Update agent processing status
   */
  async updateAgentProcessingStatus(
    agentId: string, 
    isProcessing: boolean
  ): Promise<void> {
    try {
      await this.supabase
        .from('ai_agent_channels')
        .update({ 
          is_processing: isProcessing,
          last_activity: new Date().toISOString()
        })
        .eq('agent_id', agentId)
    } catch (error) {
      console.error('Error updating agent processing status:', error)
    }
  }
}

