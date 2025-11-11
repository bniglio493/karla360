/**
 * Hook for real-time conversation updates
 * Provides real-time synchronization and notifications for conversations
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { RealtimeSync } from '@/lib/conversation-management/realtime-sync'
import { ConversationWithContext } from '@/types/conversation'
import { Message } from '@/types/crm'

export function useRealtimeConversations(organizationId?: string) {
  const [isConnected, setIsConnected] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [notifications, setNotifications] = useState<Array<{
    id: string
    type: 'conversation_status' | 'new_message' | 'transfer' | 'error'
    message: string
    timestamp: Date
    data?: any
  }>>([])
  
  const realtimeSync = useRef(new RealtimeSync())
  const unsubscribeRef = useRef<(() => void) | null>(null)

  /**
   * Add notification
   */
  const addNotification = useCallback((notification: {
    type: 'conversation_status' | 'new_message' | 'transfer' | 'error'
    message: string
    data?: any
  }) => {
    const newNotification = {
      id: crypto.randomUUID(),
      ...notification,
      timestamp: new Date()
    }

    setNotifications(prev => [newNotification, ...prev].slice(0, 50)) // Keep last 50 notifications
    setLastUpdate(new Date())
  }, [])

  /**
   * Clear notifications
   */
  const clearNotifications = useCallback(() => {
    setNotifications([])
  }, [])

  /**
   * Remove notification
   */
  const removeNotification = useCallback((notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId))
  }, [])

  /**
   * Subscribe to conversation updates
   */
  const subscribeToConversation = useCallback((
    conversationId: string,
    onUpdate: (payload: any) => void
  ) => {
    const unsubscribe = realtimeSync.current.subscribeToConversationUpdates(
      conversationId,
      (payload) => {
        onUpdate(payload)
        setLastUpdate(new Date())
      }
    )

    return unsubscribe
  }, [])

  /**
   * Subscribe to agent updates
   */
  const subscribeToAgent = useCallback((
    agentId: string,
    onUpdate: (payload: any) => void
  ) => {
    const unsubscribe = realtimeSync.current.subscribeToAgentUpdates(
      agentId,
      (payload) => {
        onUpdate(payload)
        setLastUpdate(new Date())
      }
    )

    return unsubscribe
  }, [])

  /**
   * Notify conversation status change
   */
  const notifyConversationStatusChange = useCallback(async (
    conversationId: string,
    status: string
  ) => {
    try {
      await realtimeSync.current.syncConversationStatus(conversationId, status as any)
      addNotification({
        type: 'conversation_status',
        message: `Conversation status updated to ${status}`,
        data: { conversationId, status }
      })
    } catch (error) {
      console.error('Error notifying conversation status change:', error)
      addNotification({
        type: 'error',
        message: 'Failed to sync conversation status',
        data: { error }
      })
    }
  }, [addNotification])

  /**
   * Notify new message
   */
  const notifyNewMessage = useCallback(async (
    conversationId: string,
    message: Message
  ) => {
    try {
      await realtimeSync.current.notifyNewMessage(conversationId, message)
      addNotification({
        type: 'new_message',
        message: 'New message received',
        data: { conversationId, message }
      })
    } catch (error) {
      console.error('Error notifying new message:', error)
      addNotification({
        type: 'error',
        message: 'Failed to notify new message',
        data: { error }
      })
    }
  }, [addNotification])

  /**
   * Notify conversation transfer
   */
  const notifyTransfer = useCallback(async (
    conversationId: string,
    fromAgent: string | null,
    toAgent: string | null,
    reason?: string
  ) => {
    try {
      await realtimeSync.current.notifyTransfer(conversationId, fromAgent, toAgent, reason)
      addNotification({
        type: 'transfer',
        message: `Conversation transferred ${fromAgent ? `from ${fromAgent}` : ''} ${toAgent ? `to ${toAgent}` : ''}`,
        data: { conversationId, fromAgent, toAgent, reason }
      })
    } catch (error) {
      console.error('Error notifying transfer:', error)
      addNotification({
        type: 'error',
        message: 'Failed to notify transfer',
        data: { error }
      })
    }
  }, [addNotification])

  /**
   * Test connection
   */
  const testConnection = useCallback(async () => {
    try {
      const connected = await realtimeSync.current.testConnection()
      setIsConnected(connected)
      
      if (!connected) {
        addNotification({
          type: 'error',
          message: 'Real-time connection failed'
        })
      }
      
      return connected
    } catch (error) {
      console.error('Error testing connection:', error)
      setIsConnected(false)
      addNotification({
        type: 'error',
        message: 'Connection test failed'
      })
      return false
    }
  }, [addNotification])

  /**
   * Get subscription status
   */
  const getSubscriptionStatus = useCallback(() => {
    return realtimeSync.current.getSubscriptionStatus()
  }, [])

  /**
   * Set up organization-wide real-time subscription
   */
  useEffect(() => {
    if (!organizationId) return

    const unsubscribe = realtimeSync.current.subscribeToOrganizationUpdates(
      organizationId,
      (payload) => {
        console.log('Organization real-time update:', payload)
        
        // Handle different types of updates
        switch (payload.type) {
          case 'conversation_change':
            handleConversationChange(payload)
            break
          case 'message_change':
            handleMessageChange(payload)
            break
          default:
            console.log('Unknown organization update type:', payload.type)
        }
      }
    )

    unsubscribeRef.current = unsubscribe

    // Test connection
    testConnection()

    // Cleanup on unmount
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current()
      }
    }
  }, [organizationId, testConnection])

  /**
   * Handle conversation changes
   */
  const handleConversationChange = useCallback((payload: any) => {
    const { eventType, conversation } = payload

    switch (eventType) {
      case 'INSERT':
        addNotification({
          type: 'conversation_status',
          message: 'New conversation created',
          data: { conversation }
        })
        break
      case 'UPDATE':
        addNotification({
          type: 'conversation_status',
          message: 'Conversation updated',
          data: { conversation }
        })
        break
      case 'DELETE':
        addNotification({
          type: 'conversation_status',
          message: 'Conversation deleted',
          data: { conversation }
        })
        break
    }
  }, [addNotification])

  /**
   * Handle message changes
   */
  const handleMessageChange = useCallback((payload: any) => {
    const { eventType, message } = payload

    if (eventType === 'INSERT' && message) {
      addNotification({
        type: 'new_message',
        message: 'New message received',
        data: { message }
      })
    }
  }, [addNotification])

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
    isConnected,
    lastUpdate,
    notifications,
    
    // Actions
    subscribeToConversation,
    subscribeToAgent,
    notifyConversationStatusChange,
    notifyNewMessage,
    notifyTransfer,
    testConnection,
    getSubscriptionStatus,
    
    // Notification management
    addNotification,
    clearNotifications,
    removeNotification
  }
}

