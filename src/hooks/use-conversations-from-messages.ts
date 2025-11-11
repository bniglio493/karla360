'use client'

import { useState, useEffect, useMemo } from 'react'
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

export function useConversationsFromMessages() {
  const { messages, isConnected } = useInboxRealtime()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Converter mensagens em conversas
  const conversations = useMemo(() => {
    if (!messages || messages.length === 0) {
      return []
    }
    
    // Agrupar mensagens por telefone
    const conversationsMap = new Map<string, {
      messages: InboxMsg[]
      lastMessage: InboxMsg | null
      lastContactName: string | null
      lastContactAvatarUrl: string | null
      unreadCount: number
    }>()

    // Primeira passada: processar todas as mensagens para estruturar as conversas
    messages.forEach((message) => {
      const phone = message.contact_phone
      if (!conversationsMap.has(phone)) {
        conversationsMap.set(phone, {
          messages: [],
          lastMessage: null,
          lastContactName: null,
          lastContactAvatarUrl: null,
          unreadCount: 0
        })
      }

      const conversation = conversationsMap.get(phone)!
      conversation.messages.push(message)
      
      // Atualizar última mensagem (mais recente)
      if (!conversation.lastMessage || 
          new Date(message.created_at) > new Date(conversation.lastMessage.created_at)) {
        conversation.lastMessage = message
      }

      // Contar mensagens não lidas (inbound que não foram lidas)
      // Verificar status de múltiplas formas possíveis (case-insensitive)
      const messageStatus = message.status || (message as any).status || ''
      const isRead = messageStatus === 'READ' || messageStatus === 'read' || messageStatus === 'Read'
      
      if (message.direction === 'in' && !isRead) {
        conversation.unreadCount++
      }
    })

    // Segunda passada: determinar nome, avatar e reação do contato
    conversationsMap.forEach((conversation, phone) => {
      // SEMPRE buscar o nome da PRIMEIRA mensagem INBOUND (remetente original, dono do número)
      // IMPORTANTE: direction='in' = mensagem RECEBIDA (remetente é quem enviou para você)
      // direction='out' = mensagem ENVIADA (destinatário é quem você enviou, pode ser você mesmo/Bruno e Karla)
      
      // Filtrar APENAS mensagens INBOUND (recebidas) que têm contact_name
      const inboundMessagesWithName = conversation.messages
        .filter(msg => msg.direction === 'in' && msg.contact_name && msg.contact_name.trim() !== '')
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) // Mais antiga primeiro
      
      if (inboundMessagesWithName.length > 0) {
        // Usar o nome da PRIMEIRA mensagem INBOUND (remetente original)
        conversation.lastContactName = inboundMessagesWithName[0].contact_name
      }
      // NUNCA usar nome de mensagens OUTBOUND - essas são do WhatsApp conectado

      // Buscar avatar da PRIMEIRA mensagem INBOUND (mesma lógica do nome - remetente original)
      const inboundMessagesWithAvatar = conversation.messages
        .filter(msg => msg.direction === 'in' && msg.contact_avatar_url)
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) // Mais antiga primeiro
      
      if (inboundMessagesWithAvatar.length > 0) {
        conversation.lastContactAvatarUrl = inboundMessagesWithAvatar[0].contact_avatar_url
      }

      // Buscar mensagens que FORAM REAGIDAS (têm reaction em media_info)
      // IMPORTANTE: Uma mensagem FOI REAGIDA quando ela tem reaction em media_info
      // Uma mensagem DE REAÇÃO é diferente - ela tem message_type='reaction' ou body inclui '[Reação]'
      const messagesThatWereReacted = conversation.messages
        .filter(msg => {
          const reaction = (msg as any).media_info?.reaction
          const isReactionMessageType = msg.message_type === 'reaction'
          const hasReactionBody = (msg.body || '').includes('[Reação]')
          
          // Uma mensagem foi reagida se:
          // 1. Tem reaction em media_info (foi atualizada quando recebeu reação)
          // 2. NÃO é uma mensagem de tipo 'reaction' (essas são as mensagens de reação em si)
          // 3. NÃO tem '[Reação]' no body (indica que é uma mensagem de reação)
          return reaction && 
                 reaction.trim() !== '' && 
                 !isReactionMessageType && 
                 !hasReactionBody
        })
      
      // Se encontrou mensagens que foram reagidas
      if (messagesThatWereReacted.length > 0 && conversation.lastMessage) {
        const lastMessageId = conversation.lastMessage.external_id
        
        // CRÍTICO: No WhatsApp, a reação só aparece na lista se a ÚLTIMA mensagem foi reagida
        // Buscar se a ÚLTIMA mensagem está na lista de mensagens reagidas
        const lastMessageWasReacted = messagesThatWereReacted.find(
          msg => {
            // Match por external_id (principal)
            if (msg.external_id === lastMessageId) return true
            
            // Match flexível: comparar conteúdo e tempo (para casos onde IDs podem diferir)
            const msgBody = (msg.body || '').trim()
            const lastMsgBody = (conversation.lastMessage.body || '').trim()
            const sameContent = msgBody === lastMsgBody && msgBody.length > 0
            const timeDiff = Math.abs(
              new Date(msg.created_at).getTime() - 
              new Date(conversation.lastMessage.created_at).getTime()
            )
            const sameTime = timeDiff < 10000 // Menos de 10 segundos
            
            return sameContent && sameTime
          }
        )
        
        if (lastMessageWasReacted) {
          // A última mensagem FOI reagida - mostrar a reação nela
          const reaction = (lastMessageWasReacted as any).media_info?.reaction
          if (reaction) {
            ;(conversation.lastMessage as any).reaction = reaction
          }
        }
      }
    })

    // Converter para array de conversas
    const conversationsArray: Conversation[] = Array.from(conversationsMap.entries()).map(([phone, data]) => {
      const lastMessage = data.lastMessage
      const contactName = data.lastContactName || `Contato ${phone}`
      const contactAvatarUrl = data.lastContactAvatarUrl || null
      
      return {
        id: `conv-${phone}`,
        contact: {
          id: `contact-${phone}`,
          name: contactName,
          phone: phone,
          email: null,
          avatar_url: contactAvatarUrl,
          created_at: lastMessage?.created_at || new Date().toISOString(),
          updated_at: lastMessage?.created_at || new Date().toISOString(),
          created_by: 'system',
          updated_by: 'system',
          organization_id: 'default-org',
          is_active: true,
          last_contacted_at: lastMessage?.created_at || null,
          metadata: {},
          source: 'whatsapp',
          tags: []
        },
        channel: lastMessage?.channel?.toUpperCase() || 'WHATSAPP_WEB',
        lastMessage: lastMessage ? {
          id: lastMessage.external_id,
          content: lastMessage.body,
          created_at: lastMessage.created_at,
          direction: lastMessage.direction === 'in' ? 'INBOUND' : 'OUTBOUND',
          channel: lastMessage.channel,
          // Incluir reação se houver (já foi setada na conversa.lastMessage)
          reaction: (lastMessage as any).reaction || (lastMessage as any).media_info?.reaction || null,
          media_info: lastMessage.media_info || null
        } : null,
        unreadCount: data.unreadCount,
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

    // Ordenar por última mensagem (mais recente primeiro)
    conversationsArray.sort((a, b) => {
      if (!a.lastMessage && !b.lastMessage) return 0
      if (!a.lastMessage) return 1
      if (!b.lastMessage) return -1
      return new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime()
    })

    return conversationsArray
  }, [messages])

  useEffect(() => {
    setLoading(false)
  }, [messages])

  const sendMessage = async (contactId: string, content: string, channel: string = 'WHATSAPP_WEB') => {
    // Extrair telefone do contactId (formato: contact-+351931464096)
    const phone = contactId.replace('contact-', '')
    
    // Criar mensagem enviada
    const sentMessage = {
      external_id: `sent-${Date.now()}`,
      contact_phone: phone,
      direction: 'out',
      body: content,
      channel: 'whatsapp',
      created_at: new Date().toISOString(),
      message_type: 'text',
      media_info: null
    }
    
    // Adicionar ao store
    const { addMessageToStore } = await import('@/lib/messageStore')
    addMessageToStore(sentMessage)
    
    // Disparar evento de atualização
    const { eventBus } = await import('@/lib/eventBus')
    eventBus.emit('inbox:newMessage', sentMessage)
  }

  const starConversation = async (contactId: string) => {
    // Implementar lógica de favoritar
  }

  const archiveConversation = async (contactId: string) => {
    // Implementar lógica de arquivar
  }

  return {
    conversations,
    loading,
    error,
    sendMessage,
    starConversation,
    archiveConversation,
    isConnected
  }
}
