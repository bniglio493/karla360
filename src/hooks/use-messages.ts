'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Database } from '@/lib/database.types'

type Message = Database['public']['Tables']['messages']['Row']
type Contact = Database['public']['Tables']['contacts']['Row']
type Conversation = {
  id: string
  contact: Contact
  channel: string
  lastMessage: Message | null
  unreadCount: number
  isStarred: boolean
  isArchived: boolean
  isAITransferred: boolean
  lead: {
    score: number
    status: string
    intent: string
  }
  tags: string[]
  source?: string
}

export function useMessages() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchConversations = async () => {
    try {
      setLoading(true)
      setError(null)

            // Usar a nova API de conversas reais
            const response = await fetch('/api/messages/conversations-real')
      const data = await response.json()

      if (!data.ok) {
        throw new Error(data.error || 'Erro ao buscar conversas')
      }

      setConversations(data.data || [])
    } catch (err) {
      console.error('Erro ao buscar conversas:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async (contactId: string, content: string, channel: string = 'WHATSAPP') => {
    try {
      // Buscar informações do contato para obter organization_id e thread_id
      const { data: contactData, error: contactError } = await supabase
        .from('contacts')
        .select('organization_id, phone')
        .eq('id', contactId)
        .maybeSingle()

      if (contactError) throw contactError
      if (!contactData) throw new Error('Contato não encontrado')
      
      const contact = contactData

      // Salvar mensagem no banco de dados
      const { data, error } = await supabase
        .from('messages')
        .insert({
          contact_id: contactId,
          channel: channel as any,
          direction: 'OUTBOUND',
          content,
          status: 'SENT',
          thread_id: contact.phone || contactId,
          organization_id: contact.organization_id || 'default-org',
          created_by: null // System message
        })
        .select()
        .maybeSingle()

      if (error) throw error

      // Enviar mensagem através do canal apropriado
      await sendMessageThroughChannel(contactId, content, channel, contact.phone)

      // Atualizar lista de conversas
      await fetchConversations()
      
      return data
    } catch (err) {
      console.error('Erro ao enviar mensagem:', err)
      throw err
    }
  }

  const sendMessageThroughChannel = async (contactId: string, content: string, channel: string, phoneNumber?: string) => {
    try {
      if (!phoneNumber) {
        console.log('Número de telefone não encontrado, apenas salvando no banco')
        return
      }

      // Buscar agentes ativos para o canal
      const { data: activeAgents, error: agentsError } = await supabase
        .from('ai_agent_channels')
        .select(`
          agent_id,
          channel_type,
          config,
          ai_agents!inner(name)
        `)
        .eq('is_active', true)
        .eq('channel_type', channel)

      if (agentsError || !activeAgents || activeAgents.length === 0) {
        console.log(`Nenhum agente ativo encontrado para o canal ${channel}`)
        return
      }

      // Enviar através do primeiro agente ativo (ou implementar lógica de seleção)
      const agent = activeAgents[0]
      
      if (channel === 'WHATSAPP_WEB') {
        // Enviar via WhatsApp Web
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
          console.error('Erro ao enviar via WhatsApp Web:', await response.text())
        }
      } else if (channel === 'WHATSAPP') {
        // Enviar via WhatsApp Meta API
        const whatsappService = new (await import('@/lib/whatsapp/service')).WhatsAppService({
          phoneNumberId: agent.config?.phone_number_id || '',
          accessToken: agent.config?.access_token || '',
          verifyToken: agent.config?.verify_token || '',
          webhookUrl: agent.config?.webhook_url || ''
        })
        
        await whatsappService.sendTextMessage(phoneNumber, content)
      }
      
      console.log(`Mensagem enviada via ${channel} através do agente ${agent.ai_agents.name}`)
    } catch (err) {
      console.error('Erro ao enviar mensagem através do canal:', err)
    }
  }

  const markAsRead = async (contactId: string) => {
    try {
      const { error } = await supabase
        .from('messages')
        .update({ status: 'READ' })
        .eq('contact_id', contactId)
        .eq('direction', 'INBOUND')
        .eq('status', 'DELIVERED')

      if (error) throw error

      // Atualizar lista de conversas
      await fetchConversations()
    } catch (err) {
      console.error('Erro ao marcar como lida:', err)
    }
  }

  const toggleStar = async (contactId: string) => {
    try {
      const conversation = conversations.find(c => c.contact.id === contactId)
      if (!conversation) return

      const { error } = await supabase
        .from('contacts')
        .update({ is_starred: !conversation.isStarred })
        .eq('id', contactId)

      if (error) throw error

      // Atualizar lista de conversas
      await fetchConversations()
    } catch (err) {
      console.error('Erro ao favoritar:', err)
    }
  }

  const toggleArchive = async (contactId: string) => {
    try {
      const conversation = conversations.find(c => c.contact.id === contactId)
      if (!conversation) return

      const { error } = await supabase
        .from('contacts')
        .update({ is_archived: !conversation.isArchived })
        .eq('id', contactId)

      if (error) throw error

      // Atualizar lista de conversas
      await fetchConversations()
    } catch (err) {
      console.error('Erro ao arquivar:', err)
    }
  }

  const getMessages = async (contactId: string) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: true })

      if (error) throw error
      return data || []
    } catch (err) {
      console.error('Erro ao buscar mensagens:', err)
      return []
    }
  }

  useEffect(() => {
    fetchConversations()
  }, [])

  return {
    conversations,
    loading,
    error,
    sendMessage,
    markAsRead,
    toggleStar,
    toggleArchive,
    getMessages,
    refetch: fetchConversations
  }
}
