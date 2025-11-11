/**
 * Hook for conversation management
 * Provides state management and real-time updates for conversations
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { ConversationManager } from '@/lib/conversation-management/conversation-manager'
import { RealtimeSync } from '@/lib/conversation-management/realtime-sync'
import { 
  ConversationWithContext, 
  ConversationFilters, 
  ConversationUpdate,
  ConversationStats 
} from '@/types/conversation'
import { ConversationStatus } from '@/types/conversation'

export function useConversationManagement(organizationId?: string) {
  const [conversations, setConversations] = useState<ConversationWithContext[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<ConversationStats | null>(null)
  
  const conversationManager = useRef(new ConversationManager())
  const realtimeSync = useRef(new RealtimeSync())
  const unsubscribeRef = useRef<(() => void) | null>(null)

  /**
   * Fetch conversations with filters
   */
  const fetchConversations = useCallback(async (filters: ConversationFilters = {}) => {
    try {
      setLoading(true)
      setError(null)

      const fetchedConversations = await conversationManager.current.getConversationsWithAgentContext({
        ...filters,
        organization_id: organizationId || filters.organization_id
      })

      setConversations(fetchedConversations)
    } catch (err) {
      console.error('Error fetching conversations:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch conversations')
    } finally {
      setLoading(false)
    }
  }, [organizationId])

  /**
   * Update conversation
   */
  const updateConversation = useCallback(async (
    conversationId: string,
    updates: ConversationUpdate,
    updatedBy: string
  ) => {
    try {
      setError(null)

      const updatedConversation = await conversationManager.current.updateConversation(
        conversationId,
        updates,
        updatedBy
      )

      // Update local state
      setConversations(prev => 
        prev.map(conv => 
          conv.id === conversationId 
            ? { ...conv, ...updatedConversation }
            : conv
        )
      )

      return updatedConversation
    } catch (err) {
      console.error('Error updating conversation:', err)
      setError(err instanceof Error ? err.message : 'Failed to update conversation')
      throw err
    }
  }, [])

  /**
   * Update conversation status
   */
  const updateConversationStatus = useCallback(async (
    conversationId: string,
    status: ConversationStatus,
    updatedBy: string
  ) => {
    try {
      setError(null)

      await conversationManager.current.updateConversationStatus(
        conversationId,
        status,
        updatedBy
      )

      // Update local state
      setConversations(prev => 
        prev.map(conv => 
          conv.id === conversationId 
            ? { ...conv, status, updated_at: new Date().toISOString() }
            : conv
        )
      )

      // Sync with real-time
      await realtimeSync.current.syncConversationStatus(conversationId, status)
    } catch (err) {
      console.error('Error updating conversation status:', err)
      setError(err instanceof Error ? err.message : 'Failed to update conversation status')
      throw err
    }
  }, [])

  /**
   * Mark conversation as AI transferred
   */
  const markAsAITransferred = useCallback(async (
    conversationId: string,
    agentId: string,
    updatedBy: string
  ) => {
    try {
      setError(null)

      await conversationManager.current.markAsAITransferred(
        conversationId,
        agentId,
        updatedBy
      )

      // Update local state
      setConversations(prev => 
        prev.map(conv => 
          conv.id === conversationId 
            ? { 
                ...conv, 
                agent_id: agentId, 
                status: 'ai_handling',
                updated_at: new Date().toISOString()
              }
            : conv
        )
      )

      // Notify transfer
      await realtimeSync.current.notifyTransfer(conversationId, null, agentId, 'AI takeover')
    } catch (err) {
      console.error('Error marking conversation as AI transferred:', err)
      setError(err instanceof Error ? err.message : 'Failed to mark conversation as AI transferred')
      throw err
    }
  }, [])

  /**
   * Get conversation by ID
   */
  const getConversationById = useCallback(async (conversationId: string) => {
    try {
      setError(null)
      return await conversationManager.current.getConversationById(conversationId)
    } catch (err) {
      console.error('Error getting conversation by ID:', err)
      setError(err instanceof Error ? err.message : 'Failed to get conversation')
      throw err
    }
  }, [])

  /**
   * Get conversations by agent
   */
  const getConversationsByAgent = useCallback(async (agentId: string) => {
    try {
      setError(null)
      return await conversationManager.current.getConversationsByAgent(agentId)
    } catch (err) {
      console.error('Error getting conversations by agent:', err)
      setError(err instanceof Error ? err.message : 'Failed to get conversations by agent')
      throw err
    }
  }, [])

  /**
   * Fetch conversation statistics
   */
  const fetchStats = useCallback(async () => {
    if (!organizationId) return

    try {
      setError(null)
      const fetchedStats = await conversationManager.current.getConversationStats(organizationId)
      setStats(fetchedStats)
    } catch (err) {
      console.error('Error fetching conversation stats:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch conversation stats')
    }
  }, [organizationId])

  /**
   * Create new conversation
   */
  const createConversation = useCallback(async (
    contactId: string,
    agentId: string | null,
    createdBy: string,
    priority: 'low' | 'normal' | 'high' | 'urgent' = 'normal'
  ) => {
    try {
      setError(null)

      const newConversation = await conversationManager.current.createConversation(
        contactId,
        agentId,
        createdBy,
        priority
      )

      // Add to local state
      setConversations(prev => [newConversation as ConversationWithContext, ...prev])

      return newConversation
    } catch (err) {
      console.error('Error creating conversation:', err)
      setError(err instanceof Error ? err.message : 'Failed to create conversation')
      throw err
    }
  }, [])

  /**
   * Refresh conversations
   */
  const refreshConversations = useCallback(async (filters: ConversationFilters = {}) => {
    await fetchConversations(filters)
    if (organizationId) {
      await fetchStats()
    }
  }, [fetchConversations, fetchStats, organizationId])

  /**
   * Set up real-time subscriptions
   */
  useEffect(() => {
    if (!organizationId) return

    // Subscribe to organization updates
    const unsubscribe = realtimeSync.current.subscribeToOrganizationUpdates(
      organizationId,
      (payload) => {
        console.log('Real-time update received:', payload)
        
        // Handle different types of updates
        switch (payload.type) {
          case 'conversation_change':
            handleConversationChange(payload)
            break
          case 'message_change':
            handleMessageChange(payload)
            break
          default:
            console.log('Unknown real-time update type:', payload.type)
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
   * Handle conversation changes from real-time
   */
  const handleConversationChange = useCallback((payload: any) => {
    const { eventType, conversation, oldConversation } = payload

    switch (eventType) {
      case 'INSERT':
        // New conversation added
        if (conversation) {
          setConversations(prev => [conversation, ...prev])
        }
        break
      case 'UPDATE':
        // Conversation updated
        if (conversation) {
          setConversations(prev => 
            prev.map(conv => 
              conv.id === conversation.id ? { ...conv, ...conversation } : conv
            )
          )
        }
        break
      case 'DELETE':
        // Conversation deleted
        if (oldConversation) {
          setConversations(prev => 
            prev.filter(conv => conv.id !== oldConversation.id)
          )
        }
        break
    }
  }, [])

  /**
   * Handle message changes from real-time
   */
  const handleMessageChange = useCallback((payload: any) => {
    const { eventType, message } = payload

    if (eventType === 'INSERT' && message) {
      // New message added - update last message and unread count
      setConversations(prev => 
        prev.map(conv => {
          if (conv.contact_id === message.contact_id) {
            return {
              ...conv,
              last_message: {
                content: message.content,
                created_at: message.created_at,
                direction: message.direction
              },
              unread_count: message.direction === 'INBOUND' 
                ? conv.unread_count + 1 
                : conv.unread_count
            }
          }
          return conv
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
    conversations,
    loading,
    error,
    stats,
    
    // Actions
    fetchConversations,
    updateConversation,
    updateConversationStatus,
    markAsAITransferred,
    getConversationById,
    getConversationsByAgent,
    fetchStats,
    createConversation,
    refreshConversations,
    
    // Utilities
    clearError: () => setError(null)
  }
}

