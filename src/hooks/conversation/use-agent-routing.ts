/**
 * Hook for AI agent routing and management
 * Provides state management for agent routing, availability, and performance
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { AgentRouter } from '@/lib/message-processing/agent-router'
import { RealtimeSync } from '@/lib/conversation-management/realtime-sync'
import { 
  RoutingDecision, 
  AgentAvailability, 
  AgentWorkload,
  AgentPerformance,
  AgentStatus 
} from '@/types/agent-routing'
import { ChannelType } from '@/types/ai-agent'

export function useAgentRouting(organizationId?: string) {
  const [availableAgents, setAvailableAgents] = useState<AgentAvailability[]>([])
  const [agentWorkloads, setAgentWorkloads] = useState<AgentWorkload[]>([])
  const [agentPerformance, setAgentPerformance] = useState<AgentPerformance[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const agentRouter = useRef(new AgentRouter())
  const realtimeSync = useRef(new RealtimeSync())
  const unsubscribeRef = useRef<(() => void) | null>(null)

  /**
   * Find active agent for channel
   */
  const findActiveAgent = useCallback(async (
    channel: ChannelType,
    orgId?: string
  ) => {
    try {
      setError(null)
      return await agentRouter.current.findActiveAgent(
        channel, 
        orgId || organizationId || ''
      )
    } catch (err) {
      console.error('Error finding active agent:', err)
      setError(err instanceof Error ? err.message : 'Failed to find active agent')
      throw err
    }
  }, [organizationId])

  /**
   * Check if message should escalate to human
   */
  const shouldEscalateToHuman = useCallback(async (
    message: any,
    agent: any
  ) => {
    try {
      setError(null)
      return await agentRouter.current.shouldEscalateToHuman(message, agent)
    } catch (err) {
      console.error('Error checking escalation:', err)
      setError(err instanceof Error ? err.message : 'Failed to check escalation')
      throw err
    }
  }, [])

  /**
   * Get routing decision for message
   */
  const getRoutingDecision = useCallback(async (
    message: any,
    orgId?: string
  ) => {
    try {
      setError(null)
      return await agentRouter.current.getRoutingDecision(
        message, 
        orgId || organizationId || ''
      )
    } catch (err) {
      console.error('Error getting routing decision:', err)
      setError(err instanceof Error ? err.message : 'Failed to get routing decision')
      throw err
    }
  }, [organizationId])

  /**
   * Update agent processing status
   */
  const updateAgentProcessingStatus = useCallback(async (
    agentId: string,
    isProcessing: boolean
  ) => {
    try {
      setError(null)
      await agentRouter.current.updateAgentProcessingStatus(agentId, isProcessing)
      
      // Update local state
      setAvailableAgents(prev => 
        prev.map(agent => 
          agent.agent_id === agentId 
            ? { ...agent, is_available: !isProcessing }
            : agent
        )
      )
    } catch (err) {
      console.error('Error updating agent processing status:', err)
      setError(err instanceof Error ? err.message : 'Failed to update agent processing status')
      throw err
    }
  }, [])

  /**
   * Fetch available agents
   */
  const fetchAvailableAgents = useCallback(async () => {
    if (!organizationId) return

    try {
      setLoading(true)
      setError(null)

      // This would typically fetch from a dedicated endpoint
      // For now, we'll simulate the data structure
      const mockAgents: AgentAvailability[] = [
        {
          agent_id: 'agent-1',
          is_available: true,
          current_conversations: 2,
          max_conversations: 10,
          last_activity: new Date().toISOString(),
          processing_stats: {
            messages_processed: 150,
            average_response_time_ms: 1200,
            success_rate: 0.95
          }
        },
        {
          agent_id: 'agent-2',
          is_available: false,
          current_conversations: 8,
          max_conversations: 10,
          last_activity: new Date(Date.now() - 300000).toISOString(),
          processing_stats: {
            messages_processed: 200,
            average_response_time_ms: 1500,
            success_rate: 0.88
          }
        }
      ]

      setAvailableAgents(mockAgents)
    } catch (err) {
      console.error('Error fetching available agents:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch available agents')
    } finally {
      setLoading(false)
    }
  }, [organizationId])

  /**
   * Fetch agent workloads
   */
  const fetchAgentWorkloads = useCallback(async () => {
    if (!organizationId) return

    try {
      setError(null)

      // This would typically fetch from a dedicated endpoint
      const mockWorkloads: AgentWorkload[] = [
        {
          agent_id: 'agent-1',
          active_conversations: 2,
          queued_messages: 0,
          processing_time_ms: 1200,
          last_activity: new Date().toISOString(),
          status: 'idle'
        },
        {
          agent_id: 'agent-2',
          active_conversations: 8,
          queued_messages: 3,
          processing_time_ms: 1500,
          last_activity: new Date(Date.now() - 300000).toISOString(),
          status: 'busy'
        }
      ]

      setAgentWorkloads(mockWorkloads)
    } catch (err) {
      console.error('Error fetching agent workloads:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch agent workloads')
    }
  }, [organizationId])

  /**
   * Fetch agent performance
   */
  const fetchAgentPerformance = useCallback(async (period: 'hour' | 'day' | 'week' | 'month' = 'day') => {
    if (!organizationId) return

    try {
      setError(null)

      // This would typically fetch from a dedicated endpoint
      const mockPerformance: AgentPerformance[] = [
        {
          agent_id: 'agent-1',
          period,
          metrics: {
            messages_processed: 45,
            average_response_time_ms: 1200,
            escalation_rate: 0.05,
            success_rate: 0.95,
            customer_satisfaction: 4.8
          },
          trends: {
            messages_processed_trend: 'up',
            response_time_trend: 'stable',
            escalation_rate_trend: 'down'
          }
        },
        {
          agent_id: 'agent-2',
          period,
          metrics: {
            messages_processed: 38,
            average_response_time_ms: 1500,
            escalation_rate: 0.12,
            success_rate: 0.88,
            customer_satisfaction: 4.2
          },
          trends: {
            messages_processed_trend: 'down',
            response_time_trend: 'up',
            escalation_rate_trend: 'up'
          }
        }
      ]

      setAgentPerformance(mockPerformance)
    } catch (err) {
      console.error('Error fetching agent performance:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch agent performance')
    }
  }, [organizationId])

  /**
   * Get agent status
   */
  const getAgentStatus = useCallback((agentId: string): AgentStatus | null => {
    const agent = availableAgents.find(a => a.agent_id === agentId)
    const workload = agentWorkloads.find(w => w.agent_id === agentId)
    
    if (!agent || !workload) return null

    return {
      agent_id: agentId,
      is_online: agent.is_available,
      is_processing: workload.status === 'busy' || workload.status === 'overloaded',
      current_conversations: workload.active_conversations,
      max_conversations: agent.max_conversations,
      last_activity: workload.last_activity,
      error_count: 0, // Would be calculated from actual data
      last_error: undefined
    }
  }, [availableAgents, agentWorkloads])

  /**
   * Refresh all data
   */
  const refreshData = useCallback(async () => {
    await Promise.all([
      fetchAvailableAgents(),
      fetchAgentWorkloads(),
      fetchAgentPerformance()
    ])
  }, [fetchAvailableAgents, fetchAgentWorkloads, fetchAgentPerformance])

  /**
   * Set up real-time subscriptions
   */
  useEffect(() => {
    if (!organizationId) return

    // Subscribe to agent updates
    const unsubscribe = realtimeSync.current.subscribeToOrganizationUpdates(
      organizationId,
      (payload) => {
        console.log('Agent real-time update received:', payload)
        
        // Handle agent-specific updates
        if (payload.type === 'conversation_change' && payload.conversation?.agent_id) {
          handleAgentConversationChange(payload)
        }
      }
    )

    unsubscribeRef.current = unsubscribe

    // Cleanup on unmount
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current()
      }
    }
  }, [organizationId])

  /**
   * Handle agent conversation changes
   */
  const handleAgentConversationChange = useCallback((payload: any) => {
    const { conversation, eventType } = payload
    const agentId = conversation.agent_id

    if (eventType === 'INSERT' || eventType === 'UPDATE') {
      // Update agent workload
      setAgentWorkloads(prev => 
        prev.map(workload => {
          if (workload.agent_id === agentId) {
            return {
              ...workload,
              active_conversations: conversation.status === 'ai_handling' 
                ? workload.active_conversations + 1 
                : workload.active_conversations - 1,
              last_activity: conversation.last_activity || new Date().toISOString()
            }
          }
          return workload
        })
      )
    }
  }, [])

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current()
      }
      realtimeSync.current.cleanup()
    }
  }, [])

  return {
    // State
    availableAgents,
    agentWorkloads,
    agentPerformance,
    loading,
    error,
    
    // Actions
    findActiveAgent,
    shouldEscalateToHuman,
    getRoutingDecision,
    updateAgentProcessingStatus,
    fetchAvailableAgents,
    fetchAgentWorkloads,
    fetchAgentPerformance,
    getAgentStatus,
    refreshData,
    
    // Utilities
    clearError: () => setError(null)
  }
}

