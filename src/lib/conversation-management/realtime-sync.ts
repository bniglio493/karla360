/**
 * RealtimeSync - Real-time synchronization for conversations
 * Handles real-time updates, notifications, and state synchronization
 */

import { createClient } from '@/lib/supabase/client'
import { ConversationStatus } from '@/types/conversation'
import { Message } from '@/types/crm'

export class RealtimeSync {
  private supabase: ReturnType<typeof createClient>
  private subscriptions: Map<string, any> = new Map()
  private callbacks: Map<string, Function[]> = new Map()

  constructor() {
    this.supabase = createClient()
  }

  /**
   * Sync conversation status changes
   */
  async syncConversationStatus(
    conversationId: string, 
    status: ConversationStatus
  ): Promise<void> {
    try {
      // Broadcast status change to all subscribed clients
      await this.broadcast('conversation_status_changed', {
        conversationId,
        status,
        timestamp: new Date().toISOString()
      })

      console.log(`Conversation ${conversationId} status synced to ${status}`)
    } catch (error) {
      console.error('Error syncing conversation status:', error)
      throw new Error(`Failed to sync conversation status: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Notify about new message
   */
  async notifyNewMessage(conversationId: string, message: Message): Promise<void> {
    try {
      // Broadcast new message to all subscribed clients
      await this.broadcast('new_message', {
        conversationId,
        message,
        timestamp: new Date().toISOString()
      })

      console.log(`New message notification sent for conversation ${conversationId}`)
    } catch (error) {
      console.error('Error notifying new message:', error)
      throw new Error(`Failed to notify new message: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Notify about conversation transfer
   */
  async notifyTransfer(
    conversationId: string, 
    fromAgent: string | null, 
    toAgent: string | null,
    reason?: string
  ): Promise<void> {
    try {
      await this.broadcast('conversation_transferred', {
        conversationId,
        fromAgent,
        toAgent,
        reason,
        timestamp: new Date().toISOString()
      })

      console.log(`Transfer notification sent for conversation ${conversationId}`)
    } catch (error) {
      console.error('Error notifying transfer:', error)
      throw new Error(`Failed to notify transfer: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Subscribe to conversation updates
   */
  subscribeToConversationUpdates(
    conversationId: string,
    callback: (payload: any) => void
  ): () => void {
    const channelName = `conversation:${conversationId}`
    
    // Store callback
    if (!this.callbacks.has(channelName)) {
      this.callbacks.set(channelName, [])
    }
    this.callbacks.get(channelName)!.push(callback)

    // Create subscription if it doesn't exist
    if (!this.subscriptions.has(channelName)) {
      const channel = this.supabase
        .channel(channelName)
        .on('broadcast', { event: 'conversation_status_changed' }, (payload) => {
          this.handleConversationStatusChanged(payload)
        })
        .on('broadcast', { event: 'new_message' }, (payload) => {
          this.handleNewMessage(payload)
        })
        .on('broadcast', { event: 'conversation_transferred' }, (payload) => {
          this.handleConversationTransferred(payload)
        })
        .subscribe()

      this.subscriptions.set(channelName, channel)
    }

    // Return unsubscribe function
    return () => {
      const callbacks = this.callbacks.get(channelName) || []
      const index = callbacks.indexOf(callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }

      // If no more callbacks, unsubscribe from channel
      if (callbacks.length === 0) {
        const subscription = this.subscriptions.get(channelName)
        if (subscription) {
          subscription.unsubscribe()
          this.subscriptions.delete(channelName)
        }
        this.callbacks.delete(channelName)
      }
    }
  }

  /**
   * Subscribe to organization-wide updates
   */
  subscribeToOrganizationUpdates(
    organizationId: string,
    callback: (payload: any) => void
  ): () => void {
    const channelName = `organization:${organizationId}`
    
    // Store callback
    if (!this.callbacks.has(channelName)) {
      this.callbacks.set(channelName, [])
    }
    this.callbacks.get(channelName)!.push(callback)

    // Create subscription if it doesn't exist
    if (!this.subscriptions.has(channelName)) {
      const channel = this.supabase
        .channel(channelName)
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'conversations',
          filter: `organization_id=eq.${organizationId}`
        }, (payload) => {
          this.handleConversationChange(payload)
        })
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'messages',
          filter: `organization_id=eq.${organizationId}`
        }, (payload) => {
          this.handleMessageChange(payload)
        })
        .subscribe()

      this.subscriptions.set(channelName, channel)
    }

    // Return unsubscribe function
    return () => {
      const callbacks = this.callbacks.get(channelName) || []
      const index = callbacks.indexOf(callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }

      // If no more callbacks, unsubscribe from channel
      if (callbacks.length === 0) {
        const subscription = this.subscriptions.get(channelName)
        if (subscription) {
          subscription.unsubscribe()
          this.subscriptions.delete(channelName)
        }
        this.callbacks.delete(channelName)
      }
    }
  }

  /**
   * Subscribe to agent-specific updates
   */
  subscribeToAgentUpdates(
    agentId: string,
    callback: (payload: any) => void
  ): () => void {
    const channelName = `agent:${agentId}`
    
    // Store callback
    if (!this.callbacks.has(channelName)) {
      this.callbacks.set(channelName, [])
    }
    this.callbacks.get(channelName)!.push(callback)

    // Create subscription if it doesn't exist
    if (!this.subscriptions.has(channelName)) {
      const channel = this.supabase
        .channel(channelName)
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'conversations',
          filter: `agent_id=eq.${agentId}`
        }, (payload) => {
          this.handleConversationChange(payload)
        })
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'messages',
          filter: `agent_id=eq.${agentId}`
        }, (payload) => {
          this.handleMessageChange(payload)
        })
        .subscribe()

      this.subscriptions.set(channelName, channel)
    }

    // Return unsubscribe function
    return () => {
      const callbacks = this.callbacks.get(channelName) || []
      const index = callbacks.indexOf(callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }

      // If no more callbacks, unsubscribe from channel
      if (callbacks.length === 0) {
        const subscription = this.subscriptions.get(channelName)
        if (subscription) {
          subscription.unsubscribe()
          this.subscriptions.delete(channelName)
        }
        this.callbacks.delete(channelName)
      }
    }
  }

  /**
   * Broadcast event to all subscribers
   */
  private async broadcast(event: string, payload: any): Promise<void> {
    try {
      // Broadcast to all active subscriptions
      for (const [channelName, subscription] of this.subscriptions) {
        await subscription.send({
          type: 'broadcast',
          event,
          payload
        })
      }
    } catch (error) {
      console.error('Error broadcasting event:', error)
    }
  }

  /**
   * Handle conversation status changed
   */
  private handleConversationStatusChanged(payload: any): void {
    const callbacks = this.callbacks.get(`conversation:${payload.conversationId}`) || []
    callbacks.forEach(callback => {
      try {
        callback(payload)
      } catch (error) {
        console.error('Error in conversation status callback:', error)
      }
    })
  }

  /**
   * Handle new message
   */
  private handleNewMessage(payload: any): void {
    const callbacks = this.callbacks.get(`conversation:${payload.conversationId}`) || []
    callbacks.forEach(callback => {
      try {
        callback(payload)
      } catch (error) {
        console.error('Error in new message callback:', error)
      }
    })
  }

  /**
   * Handle conversation transferred
   */
  private handleConversationTransferred(payload: any): void {
    const callbacks = this.callbacks.get(`conversation:${payload.conversationId}`) || []
    callbacks.forEach(callback => {
      try {
        callback(payload)
      } catch (error) {
        console.error('Error in conversation transferred callback:', error)
      }
    })
  }

  /**
   * Handle conversation change from database
   */
  private handleConversationChange(payload: any): void {
    const { eventType, new: newRecord, old: oldRecord } = payload

    // Notify organization subscribers
    const organizationId = newRecord?.organization_id || oldRecord?.organization_id
    if (organizationId) {
      const callbacks = this.callbacks.get(`organization:${organizationId}`) || []
      callbacks.forEach(callback => {
        try {
          callback({
            type: 'conversation_change',
            eventType,
            conversation: newRecord,
            oldConversation: oldRecord,
            timestamp: new Date().toISOString()
          })
        } catch (error) {
          console.error('Error in conversation change callback:', error)
        }
      })
    }

    // Notify agent subscribers
    const agentId = newRecord?.agent_id || oldRecord?.agent_id
    if (agentId) {
      const callbacks = this.callbacks.get(`agent:${agentId}`) || []
      callbacks.forEach(callback => {
        try {
          callback({
            type: 'conversation_change',
            eventType,
            conversation: newRecord,
            oldConversation: oldRecord,
            timestamp: new Date().toISOString()
          })
        } catch (error) {
          console.error('Error in agent conversation change callback:', error)
        }
      })
    }
  }

  /**
   * Handle message change from database
   */
  private handleMessageChange(payload: any): void {
    const { eventType, new: newRecord, old: oldRecord } = payload

    // Notify organization subscribers
    const organizationId = newRecord?.organization_id || oldRecord?.organization_id
    if (organizationId) {
      const callbacks = this.callbacks.get(`organization:${organizationId}`) || []
      callbacks.forEach(callback => {
        try {
          callback({
            type: 'message_change',
            eventType,
            message: newRecord,
            oldMessage: oldRecord,
            timestamp: new Date().toISOString()
          })
        } catch (error) {
          console.error('Error in message change callback:', error)
        }
      })
    }

    // Notify agent subscribers
    const agentId = newRecord?.agent_id || oldRecord?.agent_id
    if (agentId) {
      const callbacks = this.callbacks.get(`agent:${agentId}`) || []
      callbacks.forEach(callback => {
        try {
          callback({
            type: 'message_change',
            eventType,
            message: newRecord,
            oldMessage: oldRecord,
            timestamp: new Date().toISOString()
          })
        } catch (error) {
          console.error('Error in agent message change callback:', error)
        }
      })
    }
  }

  /**
   * Get subscription status
   */
  getSubscriptionStatus(): {
    activeSubscriptions: number
    channels: string[]
    callbacks: Record<string, number>
  } {
    const channels = Array.from(this.subscriptions.keys())
    const callbacks: Record<string, number> = {}
    
    for (const [channelName, callbacksList] of this.callbacks) {
      callbacks[channelName] = callbacksList.length
    }

    return {
      activeSubscriptions: this.subscriptions.size,
      channels,
      callbacks
    }
  }

  /**
   * Cleanup all subscriptions
   */
  cleanup(): void {
    for (const [channelName, subscription] of this.subscriptions) {
      subscription.unsubscribe()
    }
    this.subscriptions.clear()
    this.callbacks.clear()
  }

  /**
   * Test connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const { data, error } = await this.supabase
        .from('conversations')
        .select('id')
        .limit(1)

      return !error
    } catch (error) {
      console.error('Connection test failed:', error)
      return false
    }
  }
}

