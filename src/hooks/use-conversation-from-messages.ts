'use client'

import { useState, useEffect, useMemo } from 'react'
import { useInboxRealtime, type InboxMsg } from '@/hooks/useInboxRealtime'

type Message = {
  id: string
  contact_id: string
  channel: string
  direction: string
  content: string
  status: string
  thread_id: string
  organization_id: string
  created_at: string
  updated_at: string
  created_by: string
  updated_by: string
}

type Contact = {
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

export function useConversationFromMessages(contactId: string | null) {
  const { messages } = useInboxRealtime()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Filtrar mensagens do contato selecionado
  const contactMessages = useMemo(() => {
    if (!contactId) return []
    
    // Extrair telefone do contactId (formato: contact-+351931464096)
    const phone = contactId.replace('contact-', '')
    
    const filtered = messages.filter(msg => msg.contact_phone === phone)
    return filtered
  }, [messages, contactId])

  // Converter mensagens para o formato esperado e ordenar por data
  const messagesFormatted = useMemo(() => {
    const formatted = contactMessages.map((msg, index) => {
      const mt = (msg as any).message_type as string | undefined
      // Preservar media_info original do SSE
      const originalMediaInfo = (msg as any).media_info
      const mi = originalMediaInfo || (msg as any).media_info as any | undefined
      
      // Normalização de conteúdo para mídia
      const isImage = mt === 'image' || (!!mi && !!mi.thumbnail && mt !== 'text' && mt !== 'video' && mt !== 'audio' && mt !== 'document')
      const isVideo = mt === 'video'
      const isAudio = mt === 'audio' || mt === 'voice'
      const isDocument = mt === 'document'
      let content = msg.body || ''
      if (isImage) content = '[Imagem]'
      else if (isVideo) content = '[Vídeo]'
      else if (isAudio) content = msg.body?.includes('Mensagem de voz') ? '[Mensagem de voz]' : '[Áudio]'
      else if (isDocument) content = '[Documento]'

      const resolvedType = isImage
        ? 'image'
        : isVideo
        ? 'video'
        : isAudio
        ? (mt === 'voice' ? 'voice' : 'audio')
        : isDocument
        ? 'document'
        : ((mt as any) || 'text')

      return {
        id: msg.external_id || `msg-${index}`,
        contact_id: contactId || '',
        channel: msg.channel.toUpperCase(),
        direction: msg.direction === 'in' ? 'INBOUND' : 'OUTBOUND',
        content,
        status: 'DELIVERED',
        thread_id: contactId || '',
        organization_id: 'default-org',
        created_at: msg.created_at,
        updated_at: msg.created_at,
        created_by: 'system',
        updated_by: 'system',
        message_type: resolvedType as any,
        media_info: originalMediaInfo || mi || null
      } as Message & { message_type?: string; media_info?: any }
    })

    // Ordenar por data de criação (mais antiga primeiro)
    return formatted.sort((a, b) => 
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    )
  }, [contactMessages, contactId])

  // Criar objeto de contato (SEMPRE usar nome do REMETENTE ORIGINAL - primeira mensagem INBOUND)
  const contact = useMemo(() => {
    if (!contactId) return null
    
    const phone = contactId.replace('contact-', '')
    const lastMessage = contactMessages[contactMessages.length - 1]
    
    // SEMPRE buscar o nome da PRIMEIRA mensagem INBOUND (remetente original, dono do número)
    // Ordenar por data de criação (mais antiga primeiro) para pegar a primeira mensagem recebida
    const inboundMessagesWithName = contactMessages
      .filter(msg => msg.direction === 'in' && msg.contact_name)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) // Mais antiga primeiro
    
    const contactName = inboundMessagesWithName.length > 0 
      ? inboundMessagesWithName[0].contact_name 
      : `Contato ${phone}`
    
    // Buscar avatar da PRIMEIRA mensagem INBOUND também (mesma lógica)
    const inboundMessagesWithAvatar = contactMessages
      .filter(msg => msg.direction === 'in' && msg.contact_avatar_url)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) // Mais antiga primeiro
    
    const contactAvatarUrl = inboundMessagesWithAvatar.length > 0 
      ? inboundMessagesWithAvatar[0].contact_avatar_url 
      : null
    
    return {
      id: contactId,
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
    } as Contact
  }, [contactId, contactMessages])

  const sendMessage = async (content: string, channel: string = 'WHATSAPP_WEB') => {
    if (!contactId) return

    try {
      // Simular envio de mensagem
      console.log('📤 Enviando mensagem:', { contactId, content, channel })
      
      // Aqui você pode implementar a lógica real de envio
      // Por exemplo, chamar uma API que envia a mensagem via WhatsApp
      
      return {
        id: `msg-${Date.now()}`,
        contact_id: contactId,
        channel: channel,
        direction: 'OUTBOUND',
        content: content,
        status: 'SENT',
        thread_id: contactId,
        organization_id: 'default-org',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'system',
        updated_by: 'system'
      }
    } catch (err) {
      console.error('Erro ao enviar mensagem:', err)
      throw err
    }
  }

  const markAsRead = async () => {
    if (!contactId) return
    console.log('👁️ Marcando como lida:', contactId)
    // Aqui você pode implementar a lógica real de marcar como lida
  }

  const refetch = async () => {
    setLoading(true)
    // Simular carregamento
    setTimeout(() => setLoading(false), 500)
  }

  useEffect(() => {
    setLoading(false)
  }, [contactId, contactMessages])

  return {
    messages: messagesFormatted,
    contact,
    loading,
    error,
    sendMessage,
    markAsRead,
    refetch
  }
}
