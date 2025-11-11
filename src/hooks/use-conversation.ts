'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Database } from '@/lib/database.types'

type Message = Database['public']['Tables']['messages']['Row']
type Contact = Database['public']['Tables']['contacts']['Row']

export function useConversation(contactId: string | null) {
  const [messages, setMessages] = useState<Message[]>([])
  const [contact, setContact] = useState<Contact | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchMessages = async () => {
    if (!contactId) return

    try {
      setLoading(true)
      setError(null)

      // Buscar mensagens
      const { data: messagesData, error: messagesError } = await supabase
        .from('messages')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: true })

      if (messagesError) throw messagesError

      // Buscar dados do contato
      const { data: contactData, error: contactError } = await supabase
        .from('contacts')
        .select('*')
        .eq('id', contactId)
        .maybeSingle()

      if (contactError) throw contactError
      if (!contactData) throw new Error('Contato não encontrado')

      setMessages(messagesData || [])
      setContact(contactData)
    } catch (err) {
      console.error('Erro ao buscar conversa:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async (content: string, channel: string = 'WHATSAPP') => {
    if (!contactId) return

    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          contact_id: contactId,
          channel: channel as any,
          direction: 'OUTBOUND',
          content,
          status: 'SENT',
          thread_id: contactId,
          organization_id: 'default-org' // TODO: Pegar da sessão do usuário
        })
        .select()
        .maybeSingle()

      if (error) throw error

      // Adicionar mensagem à lista local
      setMessages(prev => [...prev, data])

      return data
    } catch (err) {
      console.error('Erro ao enviar mensagem:', err)
      throw err
    }
  }

  const markAsRead = async () => {
    if (!contactId) return

    try {
      const { error } = await supabase
        .from('messages')
        .update({ status: 'READ' })
        .eq('contact_id', contactId)
        .eq('direction', 'INBOUND')
        .eq('status', 'DELIVERED')

      if (error) throw error

      // Atualizar status local
      setMessages(prev => 
        prev.map(msg => 
          msg.contact_id === contactId && msg.direction === 'INBOUND' && msg.status === 'DELIVERED'
            ? { ...msg, status: 'READ' as const }
            : msg
        )
      )
    } catch (err) {
      console.error('Erro ao marcar como lida:', err)
    }
  }

  useEffect(() => {
    fetchMessages()
  }, [contactId])

  // Marcar como lida quando a conversa é aberta
  useEffect(() => {
    if (contactId) {
      markAsRead()
    }
  }, [contactId])

  return {
    messages,
    contact,
    loading,
    error,
    sendMessage,
    markAsRead,
    refetch: fetchMessages
  }
}
