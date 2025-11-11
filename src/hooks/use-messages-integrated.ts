/**
 * Integrated messages hook with AI agent support
 * Combines existing message functionality with new conversation management
 */

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Database } from '@/lib/database.types'
import { useConversationManagement } from './conversation/use-conversation-management'
import { useAgentRouting } from './conversation/use-agent-routing'
import { useRealtimeConversations } from './conversation/use-realtime-conversations'
import { MessageProcessor } from '@/lib/message-processing/message-processor'
import { AgentRouter } from '@/lib/message-processing/agent-router'
import { EscalationEngine } from '@/lib/message-processing/escalation-engine'
import { ConversationWithContext } from '@/types/conversation'
import { ProcessedMessage } from '@/types/message-processing'

type Message = Database['public']['Tables']['messages']['Row']
type Contact = Database['public']['Tables']['contacts']['Row']

export function useMessagesIntegrated(organizationId?: string) {
  // Existing state
  const [conversations, setConversations] = useState<ConversationWithContext[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // New integrated hooks
  const conversationManagement = useConversationManagement(organizationId)
  const agentRouting = useAgentRouting(organizationId)
  const realtimeConversations = useRealtimeConversations(organizationId)

  // Processing components
  const messageProcessor = new MessageProcessor()
  const agentRouter = new AgentRouter()
  const escalationEngine = new EscalationEngine()

  /**
   * Fetch conversations using the new conversation management system
   */
  const fetchConversations = useCallback(async (filters: any = {}) => {
    try {
      setLoading(true)
      setError(null)

      const fetchedConversations = await conversationManagement.fetchConversations({
        ...filters,
        organization_id: organizationId
      })

      setConversations(fetchedConversations)
    } catch (err) {
      console.error('Error fetching conversations:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch conversations')
    } finally {
      setLoading(false)
    }
  }, [conversationManagement, organizationId])

  /**
   * Send message with AI agent integration
   */
  const sendMessage = useCallback(async (
    contactId: string, 
    content: string, 
    channel: string = 'WHATSAPP'
  ) => {
    try {
      setError(null)

      // 1. Process the message
      const processedMessage = await messageProcessor.processOutgoingMessage({
        content,
        channel: channel as any,
        contact_id: contactId
      })

      // 2. Get routing decision
      const routingDecision = await agentRouter.getRoutingDecision(
        processedMessage,
        organizationId || ''
      )

      // 3. Find or create conversation
      let conversation = conversations.find(c => c.contact_id === contactId)
      if (!conversation) {
        conversation = await conversationManagement.createConversation(
          contactId,
          routingDecision.agent_id,
          'system', // TODO: Get from auth context
          'normal'
        ) as ConversationWithContext
      }

      // 4. Save message to database
      const { data: contact } = await supabase
        .from('contacts')
        .select('organization_id, phone')
        .eq('id', contactId)
        .single()

      const { data: messageData, error: messageError } = await supabase
        .from('messages')
        .insert({
          contact_id: contactId,
          channel: channel as any,
          direction: 'OUTBOUND',
          content,
          status: 'SENT',
          thread_id: contact?.phone || contactId,
          organization_id: contact?.organization_id || organizationId || 'default-org',
          agent_id: routingDecision.agent_id,
          created_by: null
        })
        .select()
        .single()

      if (messageError) throw messageError

      // 5. Send through appropriate channel if agent is available
      if (routingDecision.agent_id) {
        await sendMessageThroughAgent(contactId, content, channel, routingDecision.agent_id)
      } else {
        // Send through regular channel
        await sendMessageThroughChannel(contactId, content, channel, contact?.phone)
      }

      // 6. Update conversation
      await conversationManagement.updateConversation(
        conversation.id,
        {
          last_activity: new Date().toISOString(),
          agent_id: routingDecision.agent_id
        },
        'system'
      )

      // 7. Notify real-time updates
      await realtimeConversations.notifyNewMessage(conversation.id, messageData)

      // 8. Refresh conversations
      await fetchConversations()

      return messageData
    } catch (err) {
      console.error('Error sending message:', err)
      setError(err instanceof Error ? err.message : 'Failed to send message')
      throw err
    }
  }, [conversations, conversationManagement, agentRouter, messageProcessor, realtimeConversations, organizationId])

  /**
   * Process incoming message with AI
   */
  const processIncomingMessage = useCallback(async (
    message: any
  ): Promise<ProcessedMessage | null> => {
    try {
      // 1. Process the incoming message
      const processedMessage = await messageProcessor.processIncomingMessage(message)

      // 2. Get routing decision
      const routingDecision = await agentRouter.getRoutingDecision(
        processedMessage,
        organizationId || ''
      )

      // 3. Update message with agent information
      if (routingDecision.agent_id) {
        await supabase
          .from('messages')
          .update({ agent_id: routingDecision.agent_id })
          .eq('id', message.id)
      }

      // 4. Check for escalation
      if (routingDecision.agent_id) {
        const agent = await agentRouter.findActiveAgent(
          processedMessage.channel,
          organizationId || ''
        )

        if (agent) {
          const shouldEscalate = await agentRouter.shouldEscalateToHuman(
            processedMessage,
            agent
          )

          if (shouldEscalate) {
            // Find conversation and escalate
            const conversation = conversations.find(c => c.contact_id === message.contact_id)
            if (conversation) {
              await escalationEngine.escalateToHuman(
                conversation.id,
                'AI detected escalation need',
                'high'
              )

              await realtimeConversations.notifyTransfer(
                conversation.id,
                routingDecision.agent_id,
                null,
                'Escalated to human'
              )
            }
          } else {
            // Process with AI agent
            await processWithAIAgent(processedMessage, agent)
          }
        }
      }

      return processedMessage
    } catch (err) {
      console.error('Error processing incoming message:', err)
      return null
    }
  }, [messageProcessor, agentRouter, escalationEngine, realtimeConversations, conversations, organizationId])

  /**
   * Process message with AI agent
   */
  const processWithAIAgent = useCallback(async (
    message: ProcessedMessage,
    agent: any
  ) => {
    try {
      // Update agent processing status
      await agentRouter.updateAgentProcessingStatus(agent.id, true)

      // Generate AI response (simplified - would integrate with actual AI service)
      const aiResponse = {
        content: `Olá! Sou o ${agent.name}. Como posso ajudá-lo?`,
        confidence: 0.8,
        should_escalate: false,
        processing_time_ms: 1500
      }

      // Process agent response
      const processedResponse = await agentRouter.processAgentResponse(aiResponse)

      // Send response
      await sendMessageThroughAgent(
        message.contact_id,
        processedResponse.content,
        message.channel,
        agent.id
      )

      // Update agent processing status
      await agentRouter.updateAgentProcessingStatus(agent.id, false)
    } catch (err) {
      console.error('Error processing with AI agent:', err)
      await agentRouter.updateAgentProcessingStatus(agent.id, false)
    }
  }, [agentRouter])

  /**
   * Send message through agent
   */
  const sendMessageThroughAgent = useCallback(async (
    contactId: string,
    content: string,
    channel: string,
    agentId: string
  ) => {
    try {
      const { data: contact } = await supabase
        .from('contacts')
        .select('phone')
        .eq('id', contactId)
        .single()

      if (!contact?.phone) {
        console.log('No phone number found for contact')
        return
      }

      // Get agent configuration
      const { data: agentChannel } = await supabase
        .from('ai_agent_channels')
        .select('config, channel_type')
        .eq('agent_id', agentId)
        .eq('channel_type', channel)
        .single()

      if (!agentChannel) {
        console.log('No agent channel configuration found')
        return
      }

      // Send through appropriate channel
      if (channel === 'WHATSAPP_WEB') {
        const response = await fetch(`/api/whatsapp-web/${agentId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'send',
            to: contact.phone,
            message: content
          })
        })

        if (!response.ok) {
          console.error('Error sending via WhatsApp Web:', await response.text())
        }
      } else if (channel === 'WHATSAPP') {
        const WhatsAppService = (await import('@/lib/whatsapp/service')).WhatsAppService
        const whatsappService = new WhatsAppService({
          phoneNumberId: agentChannel.config?.phone_number_id || '',
          accessToken: agentChannel.config?.access_token || '',
          verifyToken: agentChannel.config?.verify_token || '',
          webhookUrl: agentChannel.config?.webhook_url || ''
        })

        await whatsappService.sendTextMessage(contact.phone, content)
      }

      console.log(`Message sent via ${channel} through agent ${agentId}`)
    } catch (err) {
      console.error('Error sending message through agent:', err)
    }
  }, [])

  /**
   * Send message through regular channel (fallback)
   */
  const sendMessageThroughChannel = useCallback(async (
    contactId: string,
    content: string,
    channel: string,
    phoneNumber?: string
  ) => {
    try {
      if (!phoneNumber) {
        console.log('No phone number found, only saving to database')
        return
      }

      // Get active agents for channel
      const { data: activeAgents } = await supabase
        .from('ai_agent_channels')
        .select(`
          agent_id,
          channel_type,
          config,
          ai_agents!inner(name)
        `)
        .eq('is_active', true)
        .eq('channel_type', channel)

      if (!activeAgents || activeAgents.length === 0) {
        console.log(`No active agents found for channel ${channel}`)
        return
      }

      const agent = activeAgents[0]

      if (channel === 'WHATSAPP_WEB') {
        const response = await fetch(`/api/whatsapp-web/${agent.agent_id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'send',
            to: phoneNumber,
            message: content
          })
        })

        if (!response.ok) {
          console.error('Error sending via WhatsApp Web:', await response.text())
        }
      } else if (channel === 'WHATSAPP') {
        const WhatsAppService = (await import('@/lib/whatsapp/service')).WhatsAppService
        const whatsappService = new WhatsAppService({
          phoneNumberId: agent.config?.phone_number_id || '',
          accessToken: agent.config?.access_token || '',
          verifyToken: agent.config?.verify_token || '',
          webhookUrl: agent.config?.webhook_url || ''
        })

        await whatsappService.sendTextMessage(phoneNumber, content)
      }

      console.log(`Message sent via ${channel} through agent ${agent.ai_agents.name}`)
    } catch (err) {
      console.error('Error sending message through channel:', err)
    }
  }, [])

  /**
   * Mark conversation as read
   */
  const markAsRead = useCallback(async (contactId: string) => {
    try {
      await supabase
        .from('messages')
        .update({ status: 'READ' })
        .eq('contact_id', contactId)
        .eq('direction', 'INBOUND')
        .eq('status', 'DELIVERED')

      await fetchConversations()
    } catch (err) {
      console.error('Error marking as read:', err)
    }
  }, [fetchConversations])

  /**
   * Toggle star status
   */
  const toggleStar = useCallback(async (contactId: string) => {
    try {
      const conversation = conversations.find(c => c.contact_id === contactId)
      if (!conversation) return

      await supabase
        .from('contacts')
        .update({ is_starred: !conversation.contact.is_starred })
        .eq('id', contactId)

      await fetchConversations()
    } catch (err) {
      console.error('Error toggling star:', err)
    }
  }, [conversations, fetchConversations])

  /**
   * Toggle archive status
   */
  const toggleArchive = useCallback(async (contactId: string) => {
    try {
      const conversation = conversations.find(c => c.contact_id === contactId)
      if (!conversation) return

      await supabase
        .from('contacts')
        .update({ is_archived: !conversation.contact.is_archived })
        .eq('id', contactId)

      await fetchConversations()
    } catch (err) {
      console.error('Error toggling archive:', err)
    }
  }, [conversations, fetchConversations])

  /**
   * Get messages for a contact
   */
  const getMessages = useCallback(async (contactId: string) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: true })

      if (error) throw error
      return data || []
    } catch (err) {
      console.error('Error getting messages:', err)
      return []
    }
  }, [])

  /**
   * Transfer conversation to human
   */
  const transferToHuman = useCallback(async (conversationId: string, reason?: string) => {
    try {
      await conversationManagement.updateConversationStatus(
        conversationId,
        'human_handling',
        'system'
      )

      await realtimeConversations.notifyTransfer(
        conversationId,
        null,
        null,
        reason || 'Transferred to human'
      )

      await fetchConversations()
    } catch (err) {
      console.error('Error transferring to human:', err)
    }
  }, [conversationManagement, realtimeConversations, fetchConversations])

  /**
   * Transfer conversation to AI agent
   */
  const transferToAI = useCallback(async (
    conversationId: string,
    agentId: string,
    reason?: string
  ) => {
    try {
      await conversationManagement.markAsAITransferred(
        conversationId,
        agentId,
        'system'
      )

      await realtimeConversations.notifyTransfer(
        conversationId,
        null,
        agentId,
        reason || 'Transferred to AI agent'
      )

      await fetchConversations()
    } catch (err) {
      console.error('Error transferring to AI:', err)
    }
  }, [conversationManagement, realtimeConversations, fetchConversations])

  // Initialize
  useEffect(() => {
    fetchConversations()
  }, [fetchConversations])

  return {
    // Existing interface
    conversations,
    loading,
    error,
    sendMessage,
    markAsRead,
    toggleStar,
    toggleArchive,
    getMessages,
    refetch: fetchConversations,

    // New integrated functionality
    processIncomingMessage,
    transferToHuman,
    transferToAI,

    // Access to sub-hooks
    conversationManagement,
    agentRouting,
    realtimeConversations,

    // Utilities
    clearError: () => setError(null)
  }
}

