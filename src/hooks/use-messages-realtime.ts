'use client'

import { useState, useEffect } from 'react'
import { useInboxRealtime, type InboxMsg } from '@/hooks/useInboxRealtime'

type Conversation = {
  id: string
  contact: {
    id: string
    name: string
    phone: string | null
    email: string | null
    avatar_url: string | null
    created_at: string | null
    updated_at: string | null
    created_by: string
    updated_by: string
    organization_id: string
    is_active: boolean | null
    last_contacted_at: string | null
    metadata: any
    source: string | null
    tags: string[] | null
  }
  channel: string
  lastMessage: {
    id: string
    content: string
    created_at: string
    direction: string
    channel: string
  } | null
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
  source: string
}

export function useMessages() {
  const { messages, isConnected } = useInboxRealtime()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Converte mensagens do real-time em conversas
  useEffect(() => {
    console.log('🔄 Processing messages:', messages.length, 'messages');
    
    if (messages.length === 0) {
      setConversations([])
      setLoading(false)
      return
    }

    // Agrupa mensagens por telefone
    const groupedMessages = messages.reduce((acc, msg) => {
      const phone = msg.contact_phone
      if (!acc[phone]) {
        acc[phone] = []
      }
      acc[phone].push(msg)
      return acc
    }, {} as Record<string, InboxMsg[]>)

    // Cria conversas
    console.log('📞 Grouped messages:', Object.keys(groupedMessages).length, 'contacts');
    
    const newConversations: Conversation[] = Object.entries(groupedMessages).map(([phone, msgs]) => {
      // Ordena mensagens por data
      const sortedMsgs = msgs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      const lastMsg = sortedMsgs[0]

      console.log('💬 Creating conversation for', phone, 'with', msgs.length, 'messages');

      const contactName = `WhatsApp ${phone}`;
      console.log('👤 Contact name:', contactName);

      return {
        id: phone,
        contact: {
          id: phone,
          name: contactName,
          phone: phone,
          email: null,
          avatar_url: null,
          created_at: lastMsg.created_at,
          updated_at: lastMsg.created_at,
          created_by: '00000000-0000-0000-0000-000000000004',
          updated_by: '00000000-0000-0000-0000-000000000004',
          organization_id: '00000000-0000-0000-0000-000000000001',
          is_active: true,
          last_contacted_at: lastMsg.created_at,
          metadata: null,
          source: 'whatsapp',
          tags: []
        },
        channel: 'WHATSAPP_WEB',
        lastMessage: {
          id: lastMsg.external_id,
          content: lastMsg.body,
          created_at: lastMsg.created_at,
          direction: lastMsg.direction === 'in' ? 'INBOUND' : 'OUTBOUND',
          channel: 'WHATSAPP_WEB'
        },
        unreadCount: msgs.filter(m => m.direction === 'in').length,
        isStarred: false,
        isArchived: false,
        isAITransferred: false,
        lead: {
          score: 0,
          status: 'new',
          intent: 'unknown'
        },
        tags: [],
        source: 'whatsapp'
      }
    })

    // Ordena por última mensagem
    newConversations.sort((a, b) => {
      const aTime = new Date(a.lastMessage?.created_at || 0).getTime()
      const bTime = new Date(b.lastMessage?.created_at || 0).getTime()
      return bTime - aTime
    })

    console.log('✅ Final conversations:', newConversations.length, 'conversations');
    setConversations(newConversations)
    setLoading(false)
  }, [messages])

  const sendMessage = async (contactId: string, content: string, channel: string = 'WHATSAPP_WEB') => {
    // TODO: Implementar envio de mensagem
    console.log('Sending message:', { contactId, content, channel })
  }

  const markAsRead = async (contactId: string) => {
    // TODO: Implementar marcar como lida
    console.log('Marking as read:', contactId)
  }

  const starConversation = async (contactId: string, starred: boolean) => {
    // TODO: Implementar favoritar
    console.log('Starring conversation:', { contactId, starred })
  }

  const archiveConversation = async (contactId: string, archived: boolean) => {
    // TODO: Implementar arquivar
    console.log('Archiving conversation:', { contactId, archived })
  }

  return {
    conversations,
    loading,
    error,
    sendMessage,
    markAsRead,
    starConversation,
    archiveConversation,
    isConnected
  }
}
