'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Search, 
  Filter, 
  Phone,
  Video,
  Mail,
  MessageSquare,
  Star,
  Archive,
  Trash2,
  Loader2,
  Bot,
  Wifi,
  WifiOff,
  Edit,
  Pin
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useConversationsFromMessages } from '@/hooks/use-conversations-from-messages'
import { useConversationFromMessages } from '@/hooks/use-conversation-from-messages'
import { useInboxRealtime } from '@/hooks/useInboxRealtime'
import { ConversationItem } from '@/components/messages/conversation-item'
import { MessageBubble } from '@/components/messages/message-bubble'
import { UnifiedMessageBubble } from '@/components/messages/unified-message-bubble'
import { ChannelIndicator, ChannelBadge } from '@/components/messages/channel-indicator'
import { ChannelType, CHANNEL_CONFIGS } from '@/lib/unified-types'
import { MessageInput } from '@/components/messages/message-input'
import { WhatsAppWebStatus } from '@/components/ai-agents/whatsapp-web-status'
import { WhatsAppAgentConnectionCompact } from '@/components/whatsapp/WhatsAppAgentConnectionCompact'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'react-hot-toast'
import { useWebSocket } from '@/hooks/use-websocket'
import { useLeads, LeadWithDetails } from '@/hooks/use-leads'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { LeadModal } from '@/components/crm/lead-modal'
import { ScheduleMeetingModal, TaskScheduleData } from '@/components/crm/schedule-meeting-modal'
import { SaveConversationMenu } from '@/components/inbox/save-conversation-menu'
import { DocumentAssociationDialog } from '@/components/inbox/document-association-dialog'
import { DownloadFileMenu } from '@/components/inbox/download-file-menu'

// Configuração de canais usando os tipos unificados
const channels = Object.values(CHANNEL_CONFIGS).map(config => ({
  id: config.id,
  name: config.displayName,
  count: 0,
  color: config.color,
  icon: config.icon
}))

// Adicionar opção "Todos"
const allChannels = [
  { id: 'all', name: 'Todos os canais', count: 0, color: '#6B7280', icon: '📱' },
  ...channels
]

const statuses = [
  { id: 'all', name: 'Todos' },
  { id: 'unread', name: 'Não lidas' },
  { id: 'starred', name: 'Favoritas' },
  { id: 'archived', name: 'Arquivadas' },
  { id: 'ai_transferred', name: 'Transferidas da IA', icon: '🤖' },
]

export default function InboxPage() {
  const { user } = useAuth()
  const supabase = createClient()
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null)
  const [selectedChannel, setSelectedChannel] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedAgent, setSelectedAgent] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeAgents, setActiveAgents] = useState<any[]>([])
  const [agentsLoading, setAgentsLoading] = useState(true)
  const [userId, setUserId] = useState<string>('')
  const [organizationId, setOrganizationId] = useState<string>('')
  const [starredMessages, setStarredMessages] = useState<Set<string>>(new Set())
  const [messageReactions, setMessageReactions] = useState<Map<string, string>>(new Map())
  const [pinnedMessages, setPinnedMessages] = useState<Set<string>>(new Set())
  const [deletedMessages, setDeletedMessages] = useState<Set<string>>(new Set())
  const [pinnedConversations, setPinnedConversations] = useState<Set<string>>(new Set())
  const [mutedConversations, setMutedConversations] = useState<Set<string>>(new Set())
  const [selectedLead, setSelectedLead] = useState<{ id: string; pipeline_stage: string | null; tags: string[] | null } | null>(null)
  const [leadLoading, setLeadLoading] = useState(false)
  const [leadForModal, setLeadForModal] = useState<LeadWithDetails | null>(null)
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false)
  const [isScheduleMeetingModalOpen, setIsScheduleMeetingModalOpen] = useState(false)
  const [scheduleMeetingLeadId, setScheduleMeetingLeadId] = useState<string>('')
  const [scheduleMeetingLeadName, setScheduleMeetingLeadName] = useState<string>('')
  const [leadsTags, setLeadsTags] = useState<Map<string, string[]>>(new Map()) // Map<contactId ou phone, tags[]>
  const [saveMenuOpen, setSaveMenuOpen] = useState(false)
  const [saveMenuConversationId, setSaveMenuConversationId] = useState<string | null>(null)
  const [saveLoading, setSaveLoading] = useState(false)
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false)
  const [downloadFileInfo, setDownloadFileInfo] = useState<{ messageId: string; mediaInfo: any } | null>(null)
  const [downloadLoading, setDownloadLoading] = useState(false)
  const [documentAssociationOpen, setDocumentAssociationOpen] = useState(false)
  const [pendingFileBlob, setPendingFileBlob] = useState<{ blob: Blob; fileName: string; description: string } | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Hook para gerenciar leads
  const { updateLeadStatus, updateLead } = useLeads()

  // WebSocket para notificações em tempo real (só conecta quando temos os IDs)
  const { isConnected, notifications } = useWebSocket(
    userId && organizationId ? userId : '', 
    userId && organizationId ? organizationId : ''
  )

  // Verificar autenticação Google Drive após callback e tentar fazer upload se houver arquivo pendente
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const authStatus = params.get('google_drive_auth')
    
    if (authStatus === 'success') {
      toast.success('Google Drive conectado com sucesso!')
      
      // Se houver arquivo pendente, fazer upload automaticamente após autorização
      if (downloadFileInfo?.mediaInfo && userId && organizationId) {
        // Aguardar um pouco para garantir que credenciais foram salvas no banco
        setTimeout(async () => {
          try {
            // Fazer upload automaticamente
            const { mediaInfo } = downloadFileInfo
            
            // Construir URL do arquivo
            let fileUrl = ''
            if (mediaInfo.storage_path) {
              const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
              fileUrl = `${supabaseUrl}/storage/v1/object/public/messages/${mediaInfo.storage_path}`
            } else if (mediaInfo.url && !mediaInfo.url.includes('mmg.whatsapp.net')) {
              fileUrl = mediaInfo.url
            } else if (mediaInfo.url?.includes('mmg.whatsapp.net')) {
              fileUrl = `/api/proxy-media?url=${encodeURIComponent(mediaInfo.url)}`
            } else {
              return
            }

            // Buscar arquivo
            const response = await fetch(fileUrl)
            if (!response.ok) return
            
            const blob = await response.blob()
            const formData = new FormData()
            formData.append('file', blob, mediaInfo.fileName || `download_${Date.now()}`)
            formData.append('fileName', mediaInfo.fileName || `download_${Date.now()}`)

            // Upload para Google Drive
            const uploadResponse = await fetch('/api/integrations/google-drive/upload', {
              method: 'POST',
              body: formData
            })

            if (uploadResponse.ok) {
              const result = await uploadResponse.json()
              toast.success('Arquivo salvo no Google Drive!')
              const shouldOpen = window.confirm('Deseja abrir o arquivo no Google Drive?')
              if (shouldOpen) {
                window.open(result.webViewLink, '_blank')
              }
              setDownloadMenuOpen(false)
              setDownloadFileInfo(null)
            }
          } catch (error) {
            console.error('Error auto-uploading to drive:', error)
          }
        }, 2000) // Aguardar 2s para garantir persistência
      }
      
      // Limpar URL
      window.history.replaceState({}, '', window.location.pathname)
    } else if (authStatus === 'denied') {
      toast.error('Conexão com Google Drive cancelada')
      setDownloadMenuOpen(false)
      setDownloadFileInfo(null)
      window.history.replaceState({}, '', window.location.pathname)
    } else if (authStatus === 'error') {
      const message = params.get('message')
      toast.error(`Erro ao conectar Google Drive: ${message || 'Erro desconhecido'}`)
      setDownloadMenuOpen(false)
      setDownloadFileInfo(null)
      window.history.replaceState({}, '', window.location.pathname)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Obter dados do usuário
  useEffect(() => {
    if (user) {
      setUserId(user.id)
      
      // Buscar organização do usuário corretamente
      const getUserOrganization = async () => {
        try {
          // Tenta buscar primary_organization_id primeiro, depois via memberships
          let orgId: string | undefined
          
          const { data: userData } = await supabase
            .from('users')
            .select('primary_organization_id')
            .eq('id', user.id)
            .maybeSingle()

          if (userData?.primary_organization_id) {
            orgId = userData.primary_organization_id
          } else {
            // Fallback: buscar via memberships
            const { data: membership } = await supabase
              .from('memberships')
              .select('organization_id')
              .eq('user_id', user.id)
              .eq('is_active', true)
              .maybeSingle()
            
            if (membership?.organization_id) {
              orgId = membership.organization_id
            }
          }
          
          if (orgId) {
            setOrganizationId(orgId)
          }
        } catch (error) {
          console.error('Error fetching user organization:', error)
        }
      }
      
      getUserOrganization()
    }
  }, [user])

  // Hooks para gerenciar dados
  const { 
    conversations, 
    loading: conversationsLoading, 
    error: conversationsError,
    sendMessage: sendMessageToContact,
    starConversation: toggleStar,
    archiveConversation: toggleArchive,
    isConnected: realtimeConnected
  } = useConversationsFromMessages()
  
  // Acessar setMessages para atualizar status localmente quando marcar como lidas
  const { setMessages: setInboxMessages } = useInboxRealtime()
  
  // Referência para rastrear última mensagem vista para detectar novas mensagens
  const lastSeenMessageId = useRef<string | null>(null)

  // Removed debug logs for production

  const {
    messages, 
    contact, 
    loading: conversationLoading,
    sendMessage 
  } = useConversationFromMessages(selectedContactId)

  // Sincronizar reações recebidas do WhatsApp com o estado local
  useEffect(() => {
    messages.forEach(msg => {
      const reactionInMediaInfo = (msg as any).media_info?.reaction
      if (reactionInMediaInfo) {
        // Reação recebida do WhatsApp - atualizar estado local (se ainda não existe ou se mudou)
        setMessageReactions(prev => {
          const currentReaction = prev.get(msg.id)
          // Só atualizar se não existe ou se mudou
          if (currentReaction !== reactionInMediaInfo) {
            const newMap = new Map(prev)
            newMap.set(msg.id, reactionInMediaInfo)
            return newMap
          }
          return prev
        })
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages])

  // Buscar lead vinculado ao contato selecionado
  useEffect(() => {
    const fetchLeadByContact = async () => {
      if (!selectedContactId || !organizationId) {
        setSelectedLead(null)
        return
      }

      try {
        setLeadLoading(true)
        
        // Extrair telefone do contact.id (pode ser contact-+351931464096 ou ID real)
        let phoneNumber: string | null = null
        let realContactId: string | null = null

        if (selectedContactId.startsWith('contact-')) {
          phoneNumber = selectedContactId.replace('contact-', '')
        } else {
          realContactId = selectedContactId
        }

        // Se temos phoneNumber, buscar o contato real primeiro
        if (phoneNumber) {
          const { data: realContact } = await supabase
            .from('contacts')
            .select('id')
            .eq('phone', phoneNumber)
            .eq('organization_id', organizationId)
            .maybeSingle()
          
          if (realContact) {
            realContactId = realContact.id
          } else {
            // Se não encontrou contato, não há lead vinculado
            setSelectedLead(null)
            setLeadLoading(false)
            return
          }
        }

        if (!realContactId) {
          setSelectedLead(null)
          setLeadLoading(false)
          return
        }

        // Buscar lead pelo contact_id (incluindo tags)
        const { data: lead, error } = await supabase
          .from('leads')
          .select('id, pipeline_stage, tags')
          .eq('contact_id', realContactId)
          .eq('organization_id', organizationId)
          .maybeSingle()

        if (error && error.code !== 'PGRST116') { // PGRST116 = not found
          console.error('Error fetching lead:', error)
          setSelectedLead(null)
        } else if (lead) {
          setSelectedLead({
            id: lead.id,
            pipeline_stage: lead.pipeline_stage || null,
            tags: lead.tags || null
          })
        } else {
          setSelectedLead(null)
        }
      } catch (error) {
        console.error('Error in fetchLeadByContact:', error)
        setSelectedLead(null)
      } finally {
        setLeadLoading(false)
      }
    }

    fetchLeadByContact()
  }, [selectedContactId, organizationId, supabase])

  // Buscar tags de todos os leads vinculados às conversas
  useEffect(() => {
    const fetchLeadsTags = async () => {
      if (!organizationId || conversations.length === 0) {
        return
      }

      try {
        // Extrair telefones únicos das conversas
        const phones = conversations
          .map(c => {
            const contactId = c.contact.id
            // Extrair telefone do contact.id (pode ser contact-+351931464096 ou ID real)
            if (contactId.startsWith('contact-')) {
              return contactId.replace('contact-', '')
            }
            return null
          })
          .filter((phone): phone is string => phone !== null)

        if (phones.length === 0) {
          return
        }

        // Buscar contatos reais pelos telefones
        const { data: realContacts } = await supabase
          .from('contacts')
          .select('id, phone')
          .in('phone', phones)
          .eq('organization_id', organizationId)

        if (!realContacts || realContacts.length === 0) {
          return
        }

        const contactIds = realContacts.map(c => c.id)
        const phoneToContactId = new Map<string, string>()
        realContacts.forEach(c => {
          phoneToContactId.set(c.phone, c.id)
        })

        // Buscar leads com tags pelos contact_ids
        const { data: leads } = await supabase
          .from('leads')
          .select('contact_id, tags')
          .in('contact_id', contactIds)
          .eq('organization_id', organizationId)
          .not('tags', 'is', null)

        if (!leads) {
          return
        }

        // Criar Map: contactId -> tags e phone -> tags
        const tagsMap = new Map<string, string[]>()
        leads.forEach(lead => {
          if (lead.tags && Array.isArray(lead.tags) && lead.tags.length > 0) {
            tagsMap.set(lead.contact_id, lead.tags)
            
            // Também mapear pelo telefone para facilitar busca
            const contact = realContacts.find(c => c.id === lead.contact_id)
            if (contact) {
              tagsMap.set(`contact-${contact.phone}`, lead.tags)
              tagsMap.set(contact.phone, lead.tags)
            }
          }
        })

        setLeadsTags(tagsMap)
      } catch (error) {
        console.error('Error fetching leads tags:', error)
      }
    }

    fetchLeadsTags()
  }, [conversations, organizationId, supabase])

  // Filtrar mensagens com useMemo para otimização
  const filteredMessages = useMemo(() => {
    const filtered = messages.filter((m) => {
      // Filtrar mensagens deletadas
      if (deletedMessages.has(m.id)) {
        return false
      }
      
      try {
        // normaliza removendo caracteres invisíveis e espaços extras
        const raw = (m.content || '')
        const normalized = raw
          .replace(/[\u200E\u200F\u202A-\u202E]/g, '') // LTR/RTL/invisíveis
          .replace(/\s+/g, '')
          .trim()
        // Ex.: "15:26" ou "1526" (algumas fontes removem os dois pontos)
        const onlyTime = /^(\d{1,2}:\d{2}|\d{3,4})$/.test(normalized)
        // Limita mensagens curtíssimas que são só horário
        const shortLen = normalized.length <= 5
        const unsupported = normalized === '[Imagemnaosuportada:messageContextInfo]' || raw.includes('Mensagem não suportada')
        const empty = normalized.length === 0
        // Filtra também mensagens que são apenas horário em formato de string
        const isTimeString = /^\d{1,2}:\d{2}$/.test(raw.trim())
        
        // Para imagens, só mostra se tem thumbnail base64 ou URL válida
        if (raw === '[Imagem]') {
          const hasValidThumbnail = (m as any).media_info?.thumbnail?.startsWith('data:image/')
          const hasValidUrl = (m as any).media_info?.url && !(m as any).media_info?.url.includes('mmg.whatsapp.net')
          const hasAnyMedia = (m as any).media_info?.thumbnail || (m as any).media_info?.url
          
          // Se tem base64, sempre mostra
          if (hasValidThumbnail) {
            return true;
          }
          
          // Se tem URL válida (não WhatsApp), mostra
          if (hasValidUrl) {
            return true;
          }
          
          // Se tem qualquer media, mostra (fallback)
          if (hasAnyMedia) {
            return true;
          }
          
          return false;
        }
        
        return !(onlyTime && shortLen) && !unsupported && !empty && !isTimeString
      } catch {
        return true
      }
    })

    // Ordenar: mensagens fixadas primeiro (em ordem cronológica), depois não fixadas (em ordem cronológica)
    // Ordem cronológica = mais antiga primeiro (crescente), como no WhatsApp
    return filtered.sort((a, b) => {
      const aPinned = pinnedMessages.has(a.id)
      const bPinned = pinnedMessages.has(b.id)
      
      // Se uma é fixada e outra não, a fixada vem primeiro
      if (aPinned && !bPinned) return -1
      if (!aPinned && bPinned) return 1
      
      // Se ambas são fixadas ou ambas não são, ordenar por data (mais antiga primeiro = ordem cronológica)
      const aDate = new Date(a.created_at).getTime()
      const bDate = new Date(b.created_at).getTime()
      
      // Dentro do grupo fixado, ordem cronológica (mais antiga primeiro)
      // Dentro do grupo não fixado, ordem cronológica (mais antiga primeiro)
      return aDate - bDate // Ordem crescente (mais antiga primeiro)
    })
  }, [messages, deletedMessages, pinnedMessages])

  // Rolagem automática para baixo quando uma nova mensagem chega
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])



  // Buscar agentes ativos
  const fetchActiveAgents = async () => {
    try {
      setAgentsLoading(true)
      const { data: agents, error } = await supabase
        .from('ai_agent_channels')
        .select(`
          agent_id,
          channel_type,
          is_active,
          config,
          ai_agents!inner(name, avatar_url, is_active)
        `)
        .eq('is_active', true)
        .eq('ai_agents.is_active', true) // Verificar se o agente também está ativo

      if (error) throw error
      setActiveAgents(agents || [])
    } catch (err) {
      console.error('Erro ao buscar agentes ativos:', err)
    } finally {
      setAgentsLoading(false)
    }
  }

  useEffect(() => {
    fetchActiveAgents()
  }, [])

  // Filtrar conversas
  const filteredConversations = useMemo(() => {
    let filtered = conversations

    // Filtro por canal
    if (selectedChannel !== 'all') {
      filtered = filtered.filter(conv => conv.channel === selectedChannel)
    }

    // Filtro por status
    if (selectedStatus !== 'all') {
      if (selectedStatus === 'unread') {
        filtered = filtered.filter(conv => conv.unreadCount > 0)
      } else if (selectedStatus === 'starred') {
        filtered = filtered.filter(conv => conv.isStarred)
      } else if (selectedStatus === 'archived') {
        filtered = filtered.filter(conv => conv.isArchived)
      } else if (selectedStatus === 'ai_transferred') {
        filtered = filtered.filter(conv => conv.isAITransferred)
      }
    }

    // Filtro por agente
    if (selectedAgent !== 'all') {
      filtered = filtered.filter(conv => {
        // TODO: Implementar lógica de agente quando tivermos essa informação
        return true
      })
    }

    // Filtro por busca
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(conv => 
        conv.contact.name?.toLowerCase().includes(query) ||
        conv.contact.phone?.toLowerCase().includes(query) ||
        conv.lastMessage?.content.toLowerCase().includes(query)
      )
    }

    return filtered
  }, [conversations, selectedChannel, selectedStatus, selectedAgent, searchQuery])

  const handleSendMessage = async (content: string, options?: { quotedMessageId?: string; fromMeQuoted?: boolean }) => {
    if (!selectedContactId) {
      toast.error('Selecione uma conversa primeiro')
      return
    }
    
    if (!content.trim()) {
      toast.error('Digite uma mensagem')
      return
    }
    
    try {
      // Buscar a conversa selecionada para obter o telefone
      const selectedConversation = conversations.find(c => c.contact.id === selectedContactId)
      if (!selectedConversation?.contact.phone) {
        toast.error('Telefone do contato não encontrado')
        return
      }
      
      // Enviar mensagem real para o WhatsApp via WS-Bot
      const response = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: selectedConversation.contact.phone,
          text: content,
          quotedMessageId: options?.quotedMessageId,
          fromMeQuoted: options?.fromMeQuoted ?? false
        })
      })
      
      if (response.ok) {
        toast.success('Mensagem enviada para o WhatsApp!')
        
        // Atualizar a conversa localmente para mostrar a mensagem enviada
        if (sendMessage) {
          await sendMessage(
            selectedContactId, 
            content, 
            'WHATSAPP'
          )
        }
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Erro ao enviar mensagem')
      }
    } catch (error) {
      console.error('Error sending message:', error)
      toast.error('Erro ao enviar mensagem: ' + (error instanceof Error ? error.message : 'Erro desconhecido'))
    }
  }

  const handleSendMedia = async (file: File, caption?: string) => {
    if (!selectedContactId) {
      toast.error('Selecione uma conversa primeiro')
      return
    }
    
    try {
      // Buscar a conversa selecionada para obter o telefone
      const selectedConversation = conversations.find(c => c.contact.id === selectedContactId)
      if (!selectedConversation?.contact.phone) {
        toast.error('Telefone do contato não encontrado')
        return
      }
      
      // Criar FormData para envio
      const formData = new FormData()
      formData.append('file', file)
      formData.append('to', selectedConversation.contact.phone)
      if (caption) {
        formData.append('caption', caption)
      }
      
      // Enviar mídia para o WhatsApp via API
      const response = await fetch('/api/whatsapp/send-media', {
        method: 'POST',
        body: formData
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erro ao enviar mídia')
      }
      
      await response.json()
      // Toast será mostrado pelo MessageInput após completar
      
      // Atualizar a conversa localmente para mostrar a mensagem enviada
      // TODO: Adicionar mídia ao store quando API estiver completa
    } catch (error) {
      console.error('Error sending media:', error)
      toast.error('Erro ao enviar mídia: ' + (error instanceof Error ? error.message : 'Erro desconhecido'))
      throw error // Re-throw para o componente mostrar loading
    }
  }

  // Handler com rastreamento de progresso real
  const handleSendMediaWithProgress = async (
    file: File, 
    caption: string | undefined, 
    onProgress: (progress: number) => void
  ): Promise<void> => {
    if (!selectedContactId) {
      toast.error('Selecione uma conversa primeiro')
      return
    }
    
    return new Promise((resolve, reject) => {
      try {
        // Buscar a conversa selecionada para obter o telefone
        const selectedConversation = conversations.find(c => c.contact.id === selectedContactId)
        if (!selectedConversation?.contact.phone) {
          toast.error('Telefone do contato não encontrado')
          reject(new Error('Telefone do contato não encontrado'))
          return
        }
        
        // Criar FormData para envio
        const formData = new FormData()
        formData.append('file', file)
        formData.append('to', selectedConversation.contact.phone)
        if (caption) {
          formData.append('caption', caption)
        }
        
        // Usar XMLHttpRequest para rastrear progresso real
        const xhr = new XMLHttpRequest()
        
        // Rastrear progresso do upload
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const percentComplete = Math.round((event.loaded / event.total) * 100)
            // Limitar a 95% durante upload, os últimos 5% são para processamento no servidor
            const uploadProgress = Math.min(percentComplete * 0.95, 95)
            onProgress(uploadProgress)
          }
        })
        
        // Quando o upload terminar (mas antes da resposta)
        xhr.upload.addEventListener('load', () => {
          onProgress(95) // Upload completo, aguardando processamento
        })
        
        // Quando receber resposta
        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const response = JSON.parse(xhr.responseText)
              onProgress(100) // Processamento completo
              resolve()
            } catch (error) {
              reject(new Error('Erro ao processar resposta'))
            }
          } else {
            try {
              const error = JSON.parse(xhr.responseText)
              reject(new Error(error.error || 'Erro ao enviar mídia'))
            } catch {
              reject(new Error(`Erro HTTP ${xhr.status}`))
            }
          }
        })
        
        // Tratamento de erros
        xhr.addEventListener('error', () => {
          reject(new Error('Erro de rede ao enviar mídia'))
        })
        
        xhr.addEventListener('abort', () => {
          reject(new Error('Upload cancelado'))
        })
        
        // Iniciar upload
        xhr.open('POST', '/api/whatsapp/send-media')
        xhr.send(formData)
        
      } catch (error) {
        console.error('Error setting up media upload:', error)
        reject(error instanceof Error ? error : new Error('Erro desconhecido'))
      }
    })
  }

  const handleSelectConversation = async (contactId: string) => {
    setSelectedContactId(contactId)
    
    // Marcar mensagens como lidas ao abrir a conversa (comportamento WhatsApp)
    // contactId é no formato "contact-{phone}", extrair o phone
    const phone = contactId.replace('contact-', '')
    
    try {
      // Primeiro atualizar estado local IMEDIATAMENTE para feedback visual instantâneo
      // Atualizar TODAS as mensagens INBOUND deste contato, independente do status atual
      setInboxMessages(prev => {
        const updated = prev.map(msg => {
          // Marcar todas as mensagens INBOUND deste contato como lidas
          if (msg.contact_phone === phone && msg.direction === 'in') {
            const currentStatus = msg.status || (msg as any).status
            if (currentStatus !== 'READ') {
              // Criar novo objeto para garantir que React detecte a mudança
              return { ...msg, status: 'READ' as const }
            }
          }
          return msg
        })
        
        // Sempre retornar novo array (mesmo que não tenha mudanças) para garantir re-render
        return [...updated]
      })
      
      // Depois atualizar no banco de dados
      const { error } = await supabase
        .from('messages')
        .update({ status: 'READ' })
        .eq('thread_id', phone)
        .eq('direction', 'INBOUND')
        .neq('status', 'READ')
      
      if (error) {
        console.error('Erro ao marcar mensagens como lidas:', error)
      } else {
        console.log(`✅ Marcadas como lidas: conversa ${phone}`)
      }
    } catch (err) {
      console.error('Erro ao marcar mensagens como lidas:', err)
    }
  }
  
  // Marcar novas mensagens como lidas automaticamente se a conversa estiver aberta (comportamento WhatsApp)
  useEffect(() => {
    if (!selectedContactId) return
    
    const phone = selectedContactId.replace('contact-', '')
    
    // Atualizar estado local sempre que houver mensagens desta conversa
    setInboxMessages(prev => {
      let hasUpdates = false
      const updated = prev.map(msg => {
        // Marcar todas as mensagens INBOUND desta conversa como lidas se ainda não estiverem
        if (msg.contact_phone === phone && msg.direction === 'in') {
          const currentStatus = msg.status || (msg as any).status
          if (currentStatus !== 'READ') {
            hasUpdates = true
            // Criar novo objeto para garantir que React detecte a mudança
            return { ...msg, status: 'READ' as const }
          }
        }
        return msg
      })
      
      // Se houve atualizações, também atualizar no banco
      if (hasUpdates) {
        supabase
          .from('messages')
          .update({ status: 'READ' })
          .eq('thread_id', phone)
          .eq('direction', 'INBOUND')
          .neq('status', 'READ')
          .then(({ error }) => {
            if (error) {
              console.error('Erro ao marcar novas mensagens como lidas:', error)
            } else {
              console.log(`✅ Novas mensagens marcadas como lidas automaticamente: ${phone}`)
            }
          })
      }
      
      // Sempre retornar novo array para garantir que React detecte a mudança
      return hasUpdates ? [...updated] : prev
    })
    
    // Atualizar referência da última mensagem vista
    const lastMessage = messages[messages.length - 1]
    if (lastMessage) {
      lastSeenMessageId.current = lastMessage.external_id || (lastMessage as any).id || null
    }
  }, [selectedContactId, messages, setInboxMessages, supabase])

  const handleToggleStar = (contactId: string) => {
    toggleStar(contactId)
  }

  const handleToggleArchive = (contactId: string) => {
    toggleArchive(contactId)
  }

  // Funções de ação de mensagem
  const handleReply = (messageId: string, content: string) => {
    if (!selectedContactId) {
      toast.error('Selecione uma conversa primeiro')
      return
    }
    
    // Mostrar prompt para o usuário escrever a resposta
    const replyText = prompt(`Responder à mensagem:\n"${content}"\n\nDigite sua resposta:`)
    if (replyText && replyText.trim()) {
      const replyContent = replyText.trim()
      // mapear para o ID real do WhatsApp e flag fromMe
      const targetMessage = messages.find(m => m.id === messageId) as any
      const whatsappMessageId = (targetMessage && (targetMessage.external_id || targetMessage.id)) || messageId
      const fromMeFlag = targetMessage ? (targetMessage.fromMe ?? (targetMessage.direction === 'OUTBOUND')) : false
      handleSendMessage(replyContent, { quotedMessageId: whatsappMessageId, fromMeQuoted: fromMeFlag })
    }
  }

  const handleForward = (messageId: string, content: string) => {
    if (!selectedContactId) {
      toast.error('Selecione uma conversa primeiro')
      return
    }
    
    // Mostrar prompt para o usuário escrever para quem encaminhar
    const forwardTo = prompt(`Encaminhar mensagem:\n"${content}"\n\nDigite o número ou nome do destinatário:`)
    if (forwardTo && forwardTo.trim()) {
      const forwardContent = `Fwd para ${forwardTo.trim()}: ${content}`
      handleSendMessage(forwardContent)
    }
  }

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content).then(() => {
      toast.success('Texto copiado para a área de transferência')
    }).catch(() => {
      // Fallback para navegadores mais antigos
      const textArea = document.createElement('textarea')
      textArea.value = content
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      toast.success('Texto copiado para a área de transferência')
    })
  }

  const handleStar = (messageId: string) => {
    setStarredMessages(prev => {
      const newSet = new Set(prev)
      if (newSet.has(messageId)) {
        newSet.delete(messageId)
        toast.success('Mensagem desfavoritada')
      } else {
        newSet.add(messageId)
        toast.success('Mensagem favoritada')
      }
      return newSet
    })
  }

  const handlePinMessage = (messageId: string) => {
    setPinnedMessages(prev => {
      const newSet = new Set(prev)
      if (newSet.has(messageId)) {
        newSet.delete(messageId)
        toast.success('Mensagem desfixada')
      } else {
        newSet.add(messageId)
        toast.success('Mensagem fixada')
      }
      return newSet
    })
  }

  const handleDelete = async (messageId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta mensagem?')) {
      return
    }

    try {
      // Buscar a mensagem para obter informações
      const messageToDelete = messages.find(m => m.id === messageId)
      
      if (messageToDelete && selectedContactId) {
        // Tentar deletar no Supabase (soft delete - marcar como deletada)
        const { error } = await supabase
          .from('messages')
          .update({ 
            status: 'DELETED',
            content: '[Mensagem excluída]',
            metadata: { deleted_at: new Date().toISOString(), deleted_by: userId }
          })
          .eq('id', messageId)

        if (error) {
          console.error('Error deleting message:', error)
          // Continuar mesmo se houver erro no banco
        }
      }

      // Remover da lista visualmente (sempre remove do estado local)
      setDeletedMessages(prev => {
        const newSet = new Set(prev)
        newSet.add(messageId)
        return newSet
      })

      // Remover da lista de mensagens favoritadas se estiver
      setStarredMessages(prev => {
        const newSet = new Set(prev)
        newSet.delete(messageId)
        return newSet
      })
      
      // Remover reação se tiver
      setMessageReactions(prev => {
        const newMap = new Map(prev)
        newMap.delete(messageId)
        return newMap
      })
      
      toast.success('Mensagem excluída')
    } catch (error) {
      console.error('Error deleting message:', error)
      toast.error('Erro ao excluir mensagem')
    }
  }

  // Abrir menu de download de arquivo
  const handleDownload = (messageId: string, mediaInfo: any) => {
    if (!mediaInfo?.url && !mediaInfo?.storage_path) {
      toast.error('URL de download não disponível')
      return
    }
    
    setDownloadFileInfo({ messageId, mediaInfo })
    setDownloadMenuOpen(true)
  }

  // Baixar arquivo no computador
  const handleDownloadToComputer = async () => {
    if (!downloadFileInfo?.mediaInfo) return
    
    setDownloadLoading(true)
    try {
      const { mediaInfo } = downloadFileInfo
      
      // Construir URL do arquivo
      let fileUrl = ''
      if (mediaInfo.storage_path) {
        // Usar Supabase Storage
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        fileUrl = `${supabaseUrl}/storage/v1/object/public/messages/${mediaInfo.storage_path}`
      } else if (mediaInfo.url && !mediaInfo.url.includes('mmg.whatsapp.net')) {
        // URL direta válida
        fileUrl = mediaInfo.url
      } else if (mediaInfo.url?.includes('mmg.whatsapp.net')) {
        // URL WhatsApp - usar proxy
        fileUrl = `/api/proxy-media?url=${encodeURIComponent(mediaInfo.url)}`
      } else {
        throw new Error('URL de download não disponível')
      }

      // Baixar arquivo
      const response = await fetch(fileUrl)
      if (!response.ok) {
        throw new Error('Erro ao baixar arquivo')
      }
      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = mediaInfo.fileName || `download_${Date.now()}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
      toast.success('Arquivo baixado com sucesso')
      setDownloadMenuOpen(false)
    } catch (error) {
      console.error('Error downloading file:', error)
      toast.error('Erro ao baixar arquivo')
    } finally {
      setDownloadLoading(false)
    }
  }

  // Salvar arquivo no Google Drive
  const handleDownloadToDrive = async () => {
    if (!downloadFileInfo?.mediaInfo || !userId || !organizationId) return
    
    setDownloadLoading(true)
    try {
      // Primeiro, verificar se usuário já está conectado ao Google Drive
      const checkResponse = await fetch(`/api/integrations/google-drive/check?user_id=${userId}&organization_id=${organizationId}`)
      
      // Verificar content-type ANTES de ler o body
      const contentType = checkResponse.headers.get('content-type') || ''
      
      let connected = false
      
      // Se retornou HTML, significa que a rota não foi encontrada (404)
      if (contentType.includes('text/html')) {
        const text = await checkResponse.text()
        console.error('❌ [Google Drive] Rota não encontrada (HTML):', text.substring(0, 500))
        toast.error('Erro: Rota da API não encontrada. Verifique se o servidor está rodando corretamente.')
        setDownloadLoading(false)
        return
      }
      
      // Se não for OK, tentar ler como JSON para ver o erro
      if (!checkResponse.ok) {
        try {
          const errorData = await checkResponse.json()
          console.warn('⚠️ [Google Drive] Erro na verificação:', errorData)
          // Mesmo com erro, se não está conectado, redirecionar para autorização
        } catch {
          // Se não conseguir parsear, assumir que não está conectado
        }
        
        // Não conectado ou erro, redirecionar para autorização
        const authUrl = `/api/integrations/google-drive/authorize?user_id=${userId}&organization_id=${organizationId}`
        window.location.href = authUrl
        return
      }
      
      // Tentar parsear como JSON
      try {
        const data = await checkResponse.json()
        connected = data.connected || false
      } catch (jsonError) {
        console.error('❌ [Google Drive] Erro ao parsear JSON:', jsonError)
        // Se não conseguiu parsear, assumir que não está conectado e redirecionar
        const authUrl = `/api/integrations/google-drive/authorize?user_id=${userId}&organization_id=${organizationId}`
        window.location.href = authUrl
        return
      }
      
      if (!connected) {
        // Não conectado, redirecionar para autorização
        const authUrl = `/api/integrations/google-drive/authorize?user_id=${userId}&organization_id=${organizationId}`
        window.location.href = authUrl
        return
      }

      // Usuário conectado, fazer upload
      const { mediaInfo } = downloadFileInfo
      
      // Construir URL do arquivo
      let fileUrl = ''
      if (mediaInfo.storage_path) {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        fileUrl = `${supabaseUrl}/storage/v1/object/public/messages/${mediaInfo.storage_path}`
      } else if (mediaInfo.url && !mediaInfo.url.includes('mmg.whatsapp.net')) {
        fileUrl = mediaInfo.url
      } else if (mediaInfo.url?.includes('mmg.whatsapp.net')) {
        fileUrl = `/api/proxy-media?url=${encodeURIComponent(mediaInfo.url)}`
      } else {
        throw new Error('URL de download não disponível')
      }

      // Buscar arquivo
      const response = await fetch(fileUrl)
      if (!response.ok) {
        throw new Error('Erro ao buscar arquivo')
      }
      
      const blob = await response.blob()
      const formData = new FormData()
      formData.append('file', blob, mediaInfo.fileName || `download_${Date.now()}`)
      formData.append('fileName', mediaInfo.fileName || `download_${Date.now()}`)

      // Upload para Google Drive
      const uploadResponse = await fetch('/api/integrations/google-drive/upload', {
        method: 'POST',
        body: formData
      })

      // Verificar content-type ANTES de ler o body
      const uploadContentType = uploadResponse.headers.get('content-type') || ''
      
      // Se retornou HTML, significa que a rota não foi encontrada (404)
      if (uploadContentType.includes('text/html')) {
        const htmlText = await uploadResponse.text()
        console.error('❌ [Google Drive] Rota de upload não encontrada (HTML):', htmlText.substring(0, 500))
        throw new Error('Erro: Rota da API não encontrada. Verifique se o servidor está rodando corretamente.')
      }
      
      if (!uploadResponse.ok) {
        // Tentar ler como JSON para erro estruturado
        try {
          const errorData = await uploadResponse.json()
          throw new Error(errorData.error || 'Erro ao fazer upload para o Google Drive')
        } catch (jsonError) {
          // Se não for JSON ou não conseguir parsear, retornar erro genérico com status
          throw new Error(`Erro ao fazer upload: ${uploadResponse.status} ${uploadResponse.statusText}`)
        }
      }

      // Se chegou aqui, response.ok = true
      // Verificar se é JSON válido antes de parsear
      if (!uploadContentType.includes('application/json')) {
        throw new Error(`Resposta inesperada do servidor (content-type: ${uploadContentType})`)
      }
      
      let result
      try {
        result = await uploadResponse.json()
      } catch (jsonError) {
        console.error('❌ [Google Drive] Erro ao parsear resposta JSON:', jsonError)
        throw new Error('Resposta inválida do servidor ao fazer upload')
      }
      
      toast.success('Arquivo salvo no Google Drive com sucesso!')
      
      // Perguntar se quer abrir
      setTimeout(() => {
        const shouldOpen = window.confirm('Arquivo salvo! Deseja abrir no Google Drive?')
        if (shouldOpen) {
          window.open(result.webViewLink, '_blank')
        }
      }, 500)
      
      setDownloadMenuOpen(false)
    } catch (error) {
      console.error('Error saving to drive:', error)
      toast.error('Erro ao salvar no Google Drive: ' + (error instanceof Error ? error.message : 'Erro desconhecido'))
    } finally {
      setDownloadLoading(false)
    }
  }

  // Salvar arquivo em documentos do sistema
  const handleDownloadToDocuments = async () => {
    if (!downloadFileInfo?.mediaInfo || !organizationId) {
      toast.error('Organização não encontrada. Por favor, recarregue a página.')
      return
    }
    
    setDownloadLoading(true)
    try {
      const { messageId, mediaInfo } = downloadFileInfo
      
      // Buscar mensagem para obter contexto (de messages do useConversationFromMessages)
      // messages vem de useConversationFromMessages e tem formato diferente
      const message = messages.find((m: any) => {
        const msgId = m.id || m.external_id
        return msgId === messageId || msgId === downloadFileInfo.messageId
      })
      
      // Fallback: buscar conteúdo da mensagem se não encontrar
      let messageContent = 'Arquivo anexo'
      if (message) {
        messageContent = (message as any).content || messageContent
      }

      // Construir URL do arquivo
      let fileUrl = ''
      if (mediaInfo.storage_path) {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        fileUrl = `${supabaseUrl}/storage/v1/object/public/messages/${mediaInfo.storage_path}`
      } else if (mediaInfo.url && !mediaInfo.url.includes('mmg.whatsapp.net')) {
        fileUrl = mediaInfo.url
      } else if (mediaInfo.url?.includes('mmg.whatsapp.net')) {
        fileUrl = `/api/proxy-media?url=${encodeURIComponent(mediaInfo.url)}`
      } else {
        throw new Error('URL de download não disponível')
      }

      // Buscar arquivo
      const response = await fetch(fileUrl)
      if (!response.ok) {
        throw new Error('Erro ao buscar arquivo')
      }
      
      const blob = await response.blob()
      const fileName = mediaInfo.fileName || `download_${Date.now()}`
      const description = `Arquivo de mensagem do WhatsApp - ${messageContent.substring(0, 100)}`
      
      // Armazenar blob e abrir diálogo de associação
      setPendingFileBlob({ blob, fileName, description })
      setDocumentAssociationOpen(true)
      setDownloadMenuOpen(false)
    } catch (error) {
      console.error('Error saving to documents:', error)
      toast.error('Erro ao salvar em documentos: ' + (error instanceof Error ? error.message : 'Erro desconhecido'))
    } finally {
      setDownloadLoading(false)
    }
  }

  // Processar escolha do usuário no diálogo de associação
  const handleDocumentAssociationConfirm = async (options: {
    associationType: 'new' | 'lead' | 'contact'
    leadId?: string
    contactId?: string
    customName?: string
  }) => {
    if (!pendingFileBlob || !organizationId) return

    setDownloadLoading(true)
    try {
      // Criar File a partir do Blob com tipo MIME correto
      const fileExtension = pendingFileBlob.fileName.split('.').pop()?.toLowerCase() || ''
      const mimeTypeMap: Record<string, string> = {
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'png': 'image/png',
        'gif': 'image/gif',
        'webp': 'image/webp',
        'pdf': 'application/pdf',
        'doc': 'application/msword',
        'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'xls': 'application/vnd.ms-excel',
        'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'mp4': 'video/mp4',
        'webm': 'video/webm',
        'zip': 'application/zip',
        'txt': 'text/plain',
      }
      const mimeType = mimeTypeMap[fileExtension] || 'application/octet-stream'
      
      const file = new File([pendingFileBlob.blob], pendingFileBlob.fileName, { type: mimeType })

      const formData = new FormData()
      formData.append('file', file)
      formData.append('title', options.customName || pendingFileBlob.fileName)
      formData.append('description', pendingFileBlob.description)
      formData.append('organization_id', organizationId)
      
      // Adicionar associações conforme escolha do usuário
      if (options.associationType === 'lead' && options.leadId) {
        formData.append('lead_id', options.leadId)
      } else if (options.associationType === 'contact' && options.contactId) {
        formData.append('contact_id', options.contactId)
      }

      // Salvar via API de documentos
      const saveResponse = await fetch('/api/documents', {
        method: 'POST',
        body: formData
      })

      if (!saveResponse.ok) {
        const errorData = await saveResponse.json()
        const errorMessage = errorData.error || errorData.details || 'Erro ao salvar documento'
        throw new Error(errorMessage)
      }

      toast.success('Arquivo salvo em documentos com sucesso!')
      setDocumentAssociationOpen(false)
      setPendingFileBlob(null)
    } catch (error) {
      console.error('Error saving document:', error)
      toast.error('Erro ao salvar documento: ' + (error instanceof Error ? error.message : 'Erro desconhecido'))
    } finally {
      setDownloadLoading(false)
    }
  }

  const handleView = (messageId: string, mediaInfo: any) => {
    if (mediaInfo?.url) {
      window.open(mediaInfo.url, '_blank')
    } else {
      toast.error('URL de visualização não disponível')
    }
  }

  const handleReact = async (messageId: string, emoji: string) => {
    
    if (!selectedContactId) {
      toast.error('Selecione uma conversa primeiro')
      return
    }
    
    try {
      // Buscar a conversa selecionada para obter o telefone
      const selectedConversation = conversations.find(c => c.contact.id === selectedContactId)
      if (!selectedConversation?.contact.phone) {
        toast.error('Telefone do contato não encontrado')
        return
      }
      
      // Enviar reação real para o WhatsApp
      // Preferir external_id se a mensagem contiver (ID real do WhatsApp)
      const targetMessage = messages.find(m => m.id === messageId) as any;
      const whatsappMessageId = (targetMessage && (targetMessage.external_id || targetMessage.id)) || messageId;

      const response = await fetch('/api/whatsapp/react', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: selectedConversation.contact.phone,
          messageId: whatsappMessageId,
          emoji: emoji,
          fromMe: !!targetMessage?.fromMe
        })
      })
      
      if (response.ok) {
        // Atualizar estado local apenas se a reação foi enviada com sucesso
        setMessageReactions(prev => {
          const newMap = new Map(prev)
          const currentReaction = newMap.get(messageId) || (targetMessage?.media_info?.reaction)
          if (currentReaction === emoji) {
            // Remover reação (toggle)
            newMap.delete(messageId)
            toast.success('Reação removida')
          } else {
            // Adicionar/nova reação
            newMap.set(messageId, emoji)
            toast.success(`Reação ${emoji} enviada para o WhatsApp!`)
          }
          return newMap
        })
      } else {
        const error = await response.json()
        toast.error(`Erro ao enviar reação: ${error.error}`)
      }
    } catch (error) {
      console.error('Error sending reaction:', error)
      toast.error('Erro ao enviar reação para o WhatsApp')
    }
  }

  // Funções de ação de conversa
  const handlePinConversation = (conversationId: string) => {
    setPinnedConversations(prev => {
      const newSet = new Set(prev)
      if (newSet.has(conversationId)) {
        newSet.delete(conversationId)
        toast.success('Conversa desfixada')
      } else {
        newSet.add(conversationId)
        toast.success('Conversa fixada')
      }
      return newSet
    })
  }

  const handleMuteConversation = (conversationId: string) => {
    setMutedConversations(prev => {
      const newSet = new Set(prev)
      if (newSet.has(conversationId)) {
        newSet.delete(conversationId)
        toast.success('Notificações ativadas')
      } else {
        newSet.add(conversationId)
        toast.success('Conversa silenciada')
      }
      return newSet
    })
  }

  const handleDeleteConversation = async (conversationId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta conversa? Esta ação não pode ser desfeita.')) {
      return
    }

    try {
      // Buscar a conversa pelo ID (pode ser conversation.id ou contact.id)
      const conversation = conversations.find(c => c.id === conversationId || c.contact.id === conversationId)
      if (!conversation) {
        toast.error('Conversa não encontrada')
        return
      }

      // Extrair telefone do contact.id (formato: contact-+351931464096)
      let contactId = conversation.contact.id
      let phoneNumber = conversation.contact.phone
      
      // Se o contactId tem o formato contact-${phone}, extrair o telefone
      if (contactId.startsWith('contact-')) {
        phoneNumber = contactId.replace('contact-', '')
      }

      if (!phoneNumber) {
        toast.error('Telefone do contato não encontrado')
        return
      }

      // Buscar contato real no Supabase pelo telefone
      const { data: realContact, error: findError } = await supabase
        .from('contacts')
        .select('id')
        .eq('phone', phoneNumber)
        .maybeSingle()

      if (findError) {
        console.error('Error finding contact:', findError)
        toast.error('Erro ao buscar contato no banco de dados')
        return
      }

      // Se encontrou o contato real, usar o ID real
      // Se não encontrou, pode ser que o contato não exista ainda no banco (conversa temporária)
      if (realContact) {
        // Marcar contato como arquivado (soft delete)
        const { error: archiveError } = await supabase
          .from('contacts')
          .update({ 
            is_archived: true,
            is_active: false 
          })
          .eq('id', realContact.id)

        if (archiveError) {
          console.error('Error archiving conversation:', archiveError)
          toast.error(`Erro ao excluir conversa: ${archiveError.message}`)
          return
        }

        // Usar o ID real para limpar estados
        contactId = realContact.id
        
        // Chamar toggleArchive do hook para atualizar a lista de conversas
        try {
          await toggleArchive(realContact.id)
        } catch (archiveHookError) {
          console.warn('Warning from toggleArchive hook:', archiveHookError)
        }
      } else {
        // Se não existe contato real, apenas limpar da interface
        toast.success('Conversa removida da lista')
      }

      // Remover dos estados locais usando todos os IDs possíveis
      setPinnedConversations(prev => {
        const newSet = new Set(prev)
        newSet.delete(contactId)
        newSet.delete(conversationId)
        newSet.delete(conversation.id)
        if (phoneNumber) newSet.delete(phoneNumber)
        return newSet
      })
      
      setMutedConversations(prev => {
        const newSet = new Set(prev)
        newSet.delete(contactId)
        newSet.delete(conversationId)
        newSet.delete(conversation.id)
        if (phoneNumber) newSet.delete(phoneNumber)
        return newSet
      })

      // Se for a conversa selecionada, limpar seleção
      if (selectedContactId === contactId || selectedContactId === conversationId || selectedContactId === phoneNumber) {
        setSelectedContactId(null)
      }

      toast.success('Conversa excluída com sucesso')
    } catch (error) {
      console.error('Error deleting conversation:', error)
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido'
      toast.error(`Erro ao excluir conversa: ${errorMessage}`)
    }
  }

  const handleAddContact = async (conversationId: string) => {
    try {
      // Buscar a conversa pelo ID (pode ser conversation.id ou contact.id)
      const conversation = conversations.find(c => c.id === conversationId || c.contact.id === conversationId)
      if (!conversation) {
        toast.error('Conversa não encontrada')
        return
      }

      const contact = conversation.contact

      // Verificar se o contato já existe e está ativo
      const { data: existingContact } = await supabase
        .from('contacts')
        .select('id, is_active')
        .eq('phone', contact.phone)
        .maybeSingle()

      if (existingContact) {
        if (!existingContact.is_active) {
          // Reativar contato se estiver inativo
          const { error } = await supabase
            .from('contacts')
            .update({ is_active: true })
            .eq('id', existingContact.id)

          if (error) throw error
          toast.success('Contato reativado')
        } else {
          toast.success('Contato já existe na sua agenda')
        }
        return
      }

      // Contato não existe, mas não vamos criar duplicado aqui
      // pois o contato já foi criado automaticamente quando a mensagem chegou
      toast.success('Contato já está na sua agenda')
    } catch (error) {
      console.error('Error adding contact:', error)
      toast.error('Erro ao adicionar contato')
    }
  }

  const handleShareConversation = (conversationId: string) => {
    const shareUrl = `${window.location.origin}/dashboard/corretor/inbox?conversation=${conversationId}`
    
    if (navigator.share) {
      navigator.share({
        title: 'Conversa do Inbox',
        text: 'Veja esta conversa no nosso sistema',
        url: shareUrl
      }).then(() => {
        toast.success('Conversa compartilhada')
      }).catch(() => {
        // Fallback para copiar URL
        navigator.clipboard.writeText(shareUrl).then(() => {
          toast.success('Link copiado para área de transferência')
        })
      })
    } else {
      // Fallback para copiar URL
      navigator.clipboard.writeText(shareUrl).then(() => {
        toast.success('Link copiado para área de transferência')
      })
    }
  }

  // Abrir menu de salvamento
  const handleSaveConversation = (conversationId: string) => {
    setSaveMenuConversationId(conversationId)
    setSaveMenuOpen(true)
  }

  // Função auxiliar para obter dados da conversa
  const getConversationData = (conversationId: string) => {
    if (!conversations || conversations.length === 0) {
      toast.error('Nenhuma conversa disponível')
      return null
    }

    const conversation = conversations.find(c => c.contact.id === conversationId || c.id === conversationId)
    if (!conversation) {
      toast.error('Conversa não encontrada')
      return null
    }

    // Buscar mensagens da conversa selecionada (proteger contra messages undefined)
    const conversationMessages = (messages || []).filter(msg => {
      const msgContactId = `contact-${msg.contact_phone}`
      return msgContactId === conversationId || msg.contact_phone === conversation.contact.phone
    })

    return { conversation, messages: conversationMessages }
  }

  // Salvar no computador (JSON ou TXT)
  const handleSaveToComputer = async (format: 'json' | 'txt' = 'json') => {
    if (!saveMenuConversationId) return

    setSaveLoading(true)
    try {
      const data = getConversationData(saveMenuConversationId)
      if (!data) return

      const { conversation, messages } = data
      const contactName = conversation.contact.name || conversation.contact.phone
      const dateStr = new Date().toISOString().split('T')[0]
      
      let blob: Blob
      let filename: string
      let mimeType: string

      if (format === 'json') {
        const exportData = {
          conversation: {
            id: conversation.id,
            contact: {
              name: conversation.contact.name,
              phone: conversation.contact.phone,
              email: conversation.contact.email,
              avatar_url: conversation.contact.avatar_url
            },
            channel: conversation.channel,
            createdAt: conversation.contact.created_at
          },
          messages: messages.map(msg => ({
            id: msg.id,
            content: msg.content,
            direction: msg.direction,
            createdAt: msg.created_at,
            messageType: (msg as any).message_type,
            mediaInfo: (msg as any).media_info
          })),
          exportedAt: new Date().toISOString()
        }
        blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
        filename = `conversa-${contactName}-${dateStr}.json`
        mimeType = 'application/json'
      } else {
        // Formato TXT
        const txtContent = [
          `CONVERSA: ${contactName}`,
          `Telefone: ${conversation.contact.phone}`,
          `Canal: ${conversation.channel}`,
          `Data de exportação: ${new Date().toLocaleString('pt-BR')}`,
          '',
          '='.repeat(60),
          'MENSAGENS',
          '='.repeat(60),
          '',
          ...messages.map(msg => {
            const sender = msg.direction === 'in' ? contactName : 'Você'
            const date = new Date(msg.created_at).toLocaleString('pt-BR')
            const content = msg.content || '[Mídia]'
            return `[${date}] ${sender}: ${content}`
          })
        ].join('\n')
        
        blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8' })
        filename = `conversa-${contactName}-${dateStr}.txt`
        mimeType = 'text/plain'
      }

      // Download
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      toast.success(`Conversa salva como ${format.toUpperCase()}`)
    } catch (error) {
      console.error('Error saving to computer:', error)
      toast.error('Erro ao salvar conversa')
    } finally {
      setSaveLoading(false)
    }
  }

  // Salvar no Google Drive (placeholder inicial)
  const handleSaveToDrive = async () => {
    if (!saveMenuConversationId) return

    setSaveLoading(true)
    try {
      toast.error('Integração com Google Drive ainda não implementada')
      // TODO: Implementar integração com Google Drive API
      // 1. Autenticação OAuth2
      // 2. Upload do arquivo formatado
      // 3. Retornar link do arquivo salvo
    } catch (error) {
      console.error('Error saving to Drive:', error)
      toast.error('Erro ao salvar no Google Drive')
    } finally {
      setSaveLoading(false)
    }
  }

  // Salvar em documentos do sistema
  const handleSaveToDocuments = async () => {
    if (!saveMenuConversationId || !organizationId) return

    setSaveLoading(true)
    try {
      const data = getConversationData(saveMenuConversationId)
      if (!data) return

      const { conversation, messages } = data
      const contactName = conversation.contact.name || conversation.contact.phone
      const dateStr = new Date().toISOString().split('T')[0]

      // Criar conteúdo em formato TXT para salvar
      const txtContent = [
        `CONVERSA: ${contactName}`,
        `Telefone: ${conversation.contact.phone}`,
        `Canal: ${conversation.channel}`,
        `Data de exportação: ${new Date().toLocaleString('pt-BR')}`,
        '',
        '='.repeat(60),
        'MENSAGENS',
        '='.repeat(60),
        '',
        ...messages.map(msg => {
          const sender = msg.direction === 'in' ? contactName : 'Você'
          const date = new Date(msg.created_at).toLocaleString('pt-BR')
          const content = msg.content || '[Mídia]'
          return `[${date}] ${sender}: ${content}`
        })
      ].join('\n')

      // Criar arquivo Blob
      const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8' })
      const file = new File([blob], `conversa-${contactName}-${dateStr}.txt`, { type: 'text/plain' })

      // Buscar lead vinculado ao contato (se existir)
      let leadId: string | null = null
      if (selectedLead) {
        leadId = selectedLead.id
      } else {
        // Tentar buscar lead pelo contato
        const phone = conversation.contact.phone.replace(/\D/g, '')
        const { data: contactData } = await supabase
          .from('contacts')
          .select('id')
          .eq('phone', phone)
          .eq('organization_id', organizationId)
          .maybeSingle()

        if (contactData) {
          const { data: leadData } = await supabase
            .from('leads')
            .select('id')
            .eq('contact_id', contactData.id)
            .eq('organization_id', organizationId)
            .maybeSingle()

          if (leadData) {
            leadId = leadData.id
          }
        }
      }

      // Preparar FormData para upload
      const formData = new FormData()
      formData.append('file', file)
      formData.append('organization_id', organizationId)
      formData.append('category', 'Outros')
      formData.append('type', 'other')
      formData.append('description', `Conversa do Inbox - ${contactName} - ${dateStr}`)
      formData.append('custom_name', `Conversa - ${contactName} - ${dateStr}`)
      if (leadId) {
        formData.append('lead_id', leadId)
      }

      // Fazer upload via API
      const response = await fetch('/api/documents', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erro ao salvar documento')
      }

      const result = await response.json()
      
      toast.success('Conversa salva em Documentos com sucesso')
    } catch (error) {
      console.error('Error saving to documents:', error)
      toast.error(error instanceof Error ? error.message : 'Erro ao salvar em Documentos')
    } finally {
      setSaveLoading(false)
    }
  }

  // Mantido para compatibilidade (fallback)
  const handleExportConversation = (conversationId: string) => {
    handleSaveConversation(conversationId)
  }

  // Funcionalidade de chamadas via WhatsApp usando API do sistema
  const handleCall = async () => {
    if (!contact?.phone) {
      toast.error('Número de telefone não disponível')
      return
    }

    // Limpar número (remover caracteres especiais)
    const phoneNumber = contact.phone.replace(/\D/g, '')
    
    try {
      // Tentar usar API do sistema (WS-Bot/Baileys)
      const response = await fetch('/api/whatsapp/call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: phoneNumber,
          callType: 'voice'
        })
      })

      const result = await response.json()

      if (response.status === 501) {
        // API não implementada (limitação do WhatsApp)
        // Informar usuário e abrir WhatsApp como alternativa
        toast.info('Chamadas via WhatsApp requerem o app. Abrindo WhatsApp...', {
          duration: 3000
        })
        
        const formattedPhone = phoneNumber.startsWith('55') ? phoneNumber : `55${phoneNumber}`
        const whatsappLink = `https://wa.me/${formattedPhone}`
        window.open(whatsappLink, '_blank')
        
        return
      }

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao iniciar chamada')
      }

      toast.success('Chamada iniciada com sucesso!')
    } catch (error) {
      console.error('Erro ao iniciar chamada:', error)
      toast.error('Erro ao iniciar chamada. Abrindo WhatsApp como alternativa...')
      
      // Fallback: abrir WhatsApp Web
      const formattedPhone = phoneNumber.startsWith('55') ? phoneNumber : `55${phoneNumber}`
      const whatsappLink = `https://wa.me/${formattedPhone}`
      window.open(whatsappLink, '_blank')
    }
  }

  const handleVideoCall = async () => {
    if (!contact?.phone) {
      toast.error('Número de telefone não disponível')
      return
    }

    // Limpar número (remover caracteres especiais)
    const phoneNumber = contact.phone.replace(/\D/g, '')
    
    try {
      // Tentar usar API do sistema (WS-Bot/Baileys)
      const response = await fetch('/api/whatsapp/call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: phoneNumber,
          callType: 'video'
        })
      })

      const result = await response.json()

      if (response.status === 501) {
        // API não implementada (limitação do WhatsApp)
        // Informar usuário e abrir WhatsApp como alternativa
        toast.info('Chamadas de vídeo via WhatsApp requerem o app. Abrindo WhatsApp...', {
          duration: 3000
        })
        
        const formattedPhone = phoneNumber.startsWith('55') ? phoneNumber : `55${phoneNumber}`
        const whatsappLink = `https://wa.me/${formattedPhone}`
        window.open(whatsappLink, '_blank')
        
        return
      }

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao iniciar chamada de vídeo')
      }

      toast.success('Chamada de vídeo iniciada com sucesso!')
    } catch (error) {
      console.error('Erro ao iniciar chamada de vídeo:', error)
      toast.error('Erro ao iniciar chamada de vídeo. Abrindo WhatsApp como alternativa...')
      
      // Fallback: abrir WhatsApp Web
      const formattedPhone = phoneNumber.startsWith('55') ? phoneNumber : `55${phoneNumber}`
      const whatsappLink = `https://wa.me/${formattedPhone}`
      window.open(whatsappLink, '_blank')
    }
  }

  const handleReportConversation = async (conversationId: string) => {
    const reason = prompt('Digite o motivo da denúncia:')
    if (!reason || !reason.trim()) {
      return
    }

    try {
      // Buscar a conversa pelo ID (pode ser conversation.id ou contact.id)
      const conversation = conversations.find(c => c.id === conversationId || c.contact.id === conversationId)
      if (!conversation) {
        toast.error('Conversa não encontrada')
        return
      }

      const contactId = conversation.contact.id

      // Criar registro de denúncia na tabela de mensagens ou criar uma tabela específica
      // Por enquanto, vamos salvar como uma mensagem especial ou criar um registro
      const { error } = await supabase
        .from('messages')
        .insert({
          contact_id: contactId,
          channel: conversation.channel,
          direction: 'OUTBOUND',
          content: `[DENÚNCIA] ${reason}`,
          status: 'SENT',
          thread_id: conversation.contact.phone,
          organization_id: organizationId,
          message_type: 'text',
          metadata: {
            type: 'report',
            reason: reason.trim(),
            reported_at: new Date().toISOString(),
            reported_by: userId
          }
        })

      if (error) {
        console.error('Error reporting conversation:', error)
        toast.error('Erro ao registrar denúncia')
        return
      }

      toast.success('Denúncia registrada com sucesso')
    } catch (error) {
      console.error('Error reporting conversation:', error)
      toast.error('Erro ao registrar denúncia')
    }
  }

  // Handler para atualizar pipeline stage do lead
  const handlePipelineStageChange = async (newStage: string) => {
    if (!selectedLead) {
      toast.error('Lead não encontrado para este contato')
      return
    }

    try {
      await updateLeadStatus(selectedLead.id, newStage)
      
      // Atualizar estado local
      setSelectedLead(prev => prev ? {
        ...prev,
        pipeline_stage: newStage
      } : null)
      
      toast.success('Estágio do pipeline atualizado com sucesso')
    } catch (error: any) {
      console.error('Error updating pipeline stage:', error)
      
      // ✅ Tratamento especial para erro MEETING_REQUIRES_SCHEDULE - abrir modal de agendamento (igual ao CRM)
      if (error.message === 'MEETING_REQUIRES_SCHEDULE') {
        // Buscar nome do lead para exibir na modal
        const contact = conversations.find(c => c.contact.id === selectedContactId)
        const leadName = contact?.contact.name || leadForModal?.full_name || leadForModal?.contact?.name || 'Lead'
        
        setScheduleMeetingLeadId(selectedLead.id)
        setScheduleMeetingLeadName(leadName)
        setIsScheduleMeetingModalOpen(true)
        
        toast.error('📅 É necessário criar um agendamento antes de mover para "Agendados"', {
          duration: 4000
        })
      } else {
        toast.error('Erro ao atualizar estágio do pipeline')
      }
    }
  }

  // Opções de pipeline stage
  const pipelineStages = [
    { value: 'new_ai', label: 'Novos Leads IA' },
    { value: 'new', label: 'Novos Leads Manual' },
    { value: 'qualified', label: 'Qualificados' },
    { value: 'meeting', label: 'Agendados' },
    { value: 'negotiation', label: 'Negociação' },
    { value: 'won', label: 'Fechados' },
    { value: 'lost', label: 'Perdidos' },
  ]

  // Handler para abrir modal de edição do lead
  const handleOpenLeadModal = async () => {
    if (!selectedLead || !selectedContactId || !organizationId) {
      toast.error('Lead não encontrado para este contato')
      return
    }

    try {
      // Extrair telefone do contact.id (pode ser contact-+351931464096 ou ID real)
      let phoneNumber: string | null = null
      let realContactId: string | null = null

      if (selectedContactId.startsWith('contact-')) {
        phoneNumber = selectedContactId.replace('contact-', '')
      } else {
        realContactId = selectedContactId
      }

      // Se temos phoneNumber, buscar o contato real primeiro
      if (phoneNumber) {
        const { data: realContact } = await supabase
          .from('contacts')
          .select('id')
          .eq('phone', phoneNumber)
          .eq('organization_id', organizationId)
          .maybeSingle()
        
        if (realContact) {
          realContactId = realContact.id
        } else {
          toast.error('Contato não encontrado no banco de dados')
          return
        }
      }

      if (!realContactId) {
        toast.error('ID do contato não encontrado')
        return
      }

      // Buscar lead completo pelo contact_id
      const { data: leadData, error } = await supabase
        .from('leads')
        .select('*')
        .eq('contact_id', realContactId)
        .eq('organization_id', organizationId)
        .maybeSingle()

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching lead:', error)
        toast.error('Erro ao buscar lead')
        return
      }

      if (!leadData) {
        toast.error('Lead não encontrado para este contato')
        return
      }

      // Converter para LeadWithDetails format
      const leadWithDetails: LeadWithDetails = {
        ...leadData,
        contact: {
          id: leadData.contact_id || '',
          name: leadData.full_name || contact?.name || '',
          email: leadData.email || contact?.email || '',
          phone: leadData.phone_whatsapp || contact?.phone || '',
          organization_id: leadData.organization_id || '',
          created_by: leadData.created_by || '',
          updated_by: leadData.updated_by || '',
          created_at: leadData.created_at || '',
          updated_at: leadData.updated_at || ''
        },
        property: null,
        last_ai_action: leadData.last_ai_action || null,
        last_ai_action_date: leadData.last_ai_action_date || null,
        ai_action_count: leadData.ai_action_count || 0,
        ai_action_history: leadData.ai_action_history || []
      }

      setLeadForModal(leadWithDetails)
      setIsLeadModalOpen(true)
    } catch (error) {
      console.error('Error in handleOpenLeadModal:', error)
      toast.error('Erro ao abrir edição do lead')
    }
  }

  // Handler para salvar alterações do lead
  const handleUpdateLead = async (leadData: any) => {
    if (!selectedLead) {
      toast.error('Lead não encontrado')
      return
    }

    try {
      await updateLead(selectedLead.id, leadData)
      toast.success('Lead atualizado com sucesso')
      
      // Atualizar pipeline_stage e tags local se foram alterados
      setSelectedLead(prev => prev ? {
        ...prev,
        pipeline_stage: leadData.pipeline_stage || prev.pipeline_stage,
        tags: Array.isArray(leadData.tags) ? leadData.tags : prev.tags
      } : null)

      // Atualizar tags no Map para refletir na lista de conversas (inclui array vazio para remover tags)
      if (Array.isArray(leadData.tags) && selectedContactId) {
        setLeadsTags(prev => {
          const newMap = new Map(prev)
          newMap.set(selectedContactId, leadData.tags as string[])
          
          // Também atualizar pelo telefone se disponível
          const contact = conversations.find(c => c.contact.id === selectedContactId)
          if (contact?.contact.phone) {
            newMap.set(`contact-${contact.contact.phone}`, leadData.tags as string[])
            newMap.set(contact.contact.phone, leadData.tags as string[])
          }
          
          return newMap
        })
      }

      // Fechar modal após salvar
      setTimeout(() => {
        setIsLeadModalOpen(false)
        setLeadForModal(null)
      }, 500)
    } catch (error) {
      console.error('Error updating lead:', error)
      toast.error('Erro ao atualizar lead')
    }
  }

  // ✅ Handler para recarregar lead após criar/deletar agendamentos (chamado pelo LeadModal)
  const handleLeadsUpdated = async () => {
    if (!selectedLead || !selectedContactId || !organizationId) {
      return // Não há lead selecionado, não precisa recarregar
    }

    try {
      // Extrair telefone do contact.id (pode ser contact-+351931464096 ou ID real)
      let phoneNumber: string | null = null
      let realContactId: string | null = null

      if (selectedContactId.startsWith('contact-')) {
        phoneNumber = selectedContactId.replace('contact-', '')
      } else {
        realContactId = selectedContactId
      }

      // Se temos phoneNumber, buscar o contato real primeiro
      if (phoneNumber) {
        const { data: realContact } = await supabase
          .from('contacts')
          .select('id')
          .eq('phone', phoneNumber)
          .eq('organization_id', organizationId)
          .maybeSingle()
        
        if (realContact) {
          realContactId = realContact.id
        } else {
          console.warn('Contato não encontrado ao recarregar lead')
          return
        }
      }

      if (!realContactId) {
        return
      }

      // Buscar lead atualizado pelo contact_id
      const { data: leadData, error } = await supabase
        .from('leads')
        .select('id, pipeline_stage, tags')
        .eq('contact_id', realContactId)
        .eq('organization_id', organizationId)
        .maybeSingle()

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching lead after update:', error)
        return
      }

      if (leadData) {
        // Atualizar selectedLead state
        setSelectedLead({
          id: leadData.id,
          pipeline_stage: leadData.pipeline_stage || null,
          tags: leadData.tags || null
        })

        // Se o modal estiver aberto, recarregar lead completo para o modal
        if (isLeadModalOpen && leadForModal) {
          const { data: fullLeadData } = await supabase
            .from('leads')
            .select('*')
            .eq('id', leadData.id)
            .maybeSingle()

          if (fullLeadData) {
            const contact = conversations.find(c => c.contact.id === selectedContactId)
            const leadWithDetails: LeadWithDetails = {
              ...fullLeadData,
              contact: {
                id: fullLeadData.contact_id || '',
                name: fullLeadData.full_name || contact?.name || '',
                email: fullLeadData.email || contact?.email || '',
                phone: fullLeadData.phone_whatsapp || contact?.phone || '',
                organization_id: fullLeadData.organization_id || '',
                created_by: fullLeadData.created_by || '',
                updated_by: fullLeadData.updated_by || '',
                created_at: fullLeadData.created_at || '',
                updated_at: fullLeadData.updated_at || ''
              },
              property: null,
              last_ai_action: fullLeadData.last_ai_action || null,
              last_ai_action_date: fullLeadData.last_ai_action_date || null,
              ai_action_count: fullLeadData.ai_action_count || 0,
              ai_action_history: fullLeadData.ai_action_history || []
            }
            setLeadForModal(leadWithDetails)
          }
        }
      }
    } catch (error) {
      console.error('Error in handleLeadsUpdated:', error)
      // Não mostrar erro ao usuário - é apenas uma atualização em background
    }
  }

  // ✅ Handler para criar agendamento (igual ao CRM)
  const handleScheduleMeeting = async (taskData: TaskScheduleData) => {
    try {
      const response = await fetch('/api/tasks/create-with-calendar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...taskData,
          leadId: scheduleMeetingLeadId
        })
      })

      // ✅ CRÍTICO: Verificar se a resposta é JSON antes de fazer parse
      const contentType = response.headers.get('content-type')
      let result: any
      
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text()
        console.error('❌ [Schedule Meeting] Resposta não é JSON:', {
          status: response.status,
          statusText: response.statusText,
          contentType,
          bodyPreview: text.substring(0, 500)
        })
        
        if (response.ok) {
          throw new Error('Erro interno: servidor retornou resposta inválida. Verifique os logs do servidor.')
        } else {
          throw new Error(`Erro ao criar agendamento: ${response.statusText || 'Resposta inválida do servidor'}`)
        }
      }

      // Tentar fazer parse do JSON
      try {
        result = await response.json()
      } catch (parseError) {
        console.error('❌ [Schedule Meeting] Erro ao fazer parse do JSON:', parseError)
        throw new Error('Erro ao processar resposta do servidor')
      }

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao criar agendamento')
      }
      
      // Recarregar lead após criar agendamento
      await handleLeadsUpdated()
      
      // Tentar mover lead para "meeting" novamente
      try {
        await updateLeadStatus(scheduleMeetingLeadId, 'meeting')
        toast.success('Agendamento criado! O lead foi movido para "Agendados" com sucesso')
      } catch (moveError: any) {
        // Se ainda falhar, pelo menos o agendamento foi criado
        console.warn('Agendamento criado mas não foi possível mover lead:', moveError)
        toast.success('Agendamento criado! O agendamento foi criado com sucesso')
      }
      
      // Fechar modal
      setIsScheduleMeetingModalOpen(false)
      setScheduleMeetingLeadId('')
      setScheduleMeetingLeadName('')
    } catch (error: any) {
      console.error('Erro ao criar agendamento:', error)
      throw error // Re-throw para o modal tratar
    }
  }

  if (conversationsError) {
    return (
      <div className="px-6 h-[calc(100vh-12rem)] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-red-600 mb-2">Erro ao carregar conversas</h2>
          <p className="text-gray-600">{conversationsError}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full w-full flex bg-white dark:bg-gray-900 overflow-hidden max-h-full">
      {/* Sidebar - Conversations List */}
      <div className="w-1/3 lg:w-2/5 xl:w-1/3 border-r border-gray-200 dark:border-gray-700 flex flex-col bg-white dark:bg-gray-800 h-full max-h-full overflow-hidden">
        {/* Header Fixo - Título e Menu */}
        <div className="p-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Inbox Unificado</h2>
              <div className="flex items-center space-x-3 text-xs text-gray-500">
                {/* Status Online */}
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-green-600 font-medium">Online</span>
                </div>
                {/* Contador de Agentes */}
                <div className="flex items-center space-x-1">
                  <Bot className="h-3 w-3 text-blue-500" />
                  <span>{activeAgents.length} agente(s)</span>
                </div>
                {/* Real-time */}
                <div className="flex items-center space-x-1">
                  {realtimeConnected ? (
                    <Wifi className="h-3 w-3 text-green-500" />
                  ) : (
                    <WifiOff className="h-3 w-3 text-red-500" />
                  )}
                  <span>Real-time</span>
                </div>
                <span>{conversations.length} conversas</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filtros Fixos - Não rolam */}
        <div className="p-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex-shrink-0 space-y-3">
          {/* Seletor de Agentes */}
          <div>
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="w-full h-8 text-xs border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-2"
            >
              <option value="all">🤖 Todos os agentes</option>
              {activeAgents.map((agent) => (
                <option key={agent.agent_id} value={agent.agent_id}>
                  {agent.ai_agents?.name || 'Agente sem nome'} ({agent.channel_type})
                </option>
              ))}
            </select>
          </div>

          {/* Seletor de Canal */}
          <div>
            <select
              value={selectedChannel}
              onChange={(e) => setSelectedChannel(e.target.value)}
              className="w-full h-8 text-xs border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-2"
            >
              {allChannels.map((channel) => (
                <option key={channel.id} value={channel.id}>
                  {channel.icon} {channel.name}
                </option>
              ))}
            </select>
          </div>

          {/* Seletor de Status */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full h-8 text-xs border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-2"
            >
              {statuses.map((status) => (
                <option key={status.id} value={status.id}>
                  {status.icon || ''} {status.name}
                </option>
              ))}
            </select>
          </div>

          {/* Barra de Busca */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar conversas"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-9 text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-lg"
            />
          </div>
        </div>

        {/* Conversations List - Apenas esta área rola */}
        <div className="flex-1 overflow-y-auto bg-white dark:bg-gray-800 min-h-0">
          {conversationsLoading ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 px-4">
              {selectedStatus === 'ai_transferred' ? (
                <>
                  <div className="text-4xl mb-2">🤖</div>
                  <p className="text-sm text-gray-500 text-center">Nenhuma conversa transferida da IA</p>
                  <p className="text-xs text-gray-400 text-center mt-1">
                    Conversas dos agentes de IA aparecerão aqui quando forem transferidas para humanos
                  </p>
                </>
              ) : (
                <>
                  <MessageSquare className="h-8 w-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500 text-center">Nenhuma conversa encontrada</p>
                </>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredConversations.map((conversation) => {
                // Buscar tags para esta conversa
                const conversationTags = leadsTags.get(conversation.contact.id) || 
                                        leadsTags.get(conversation.contact.phone || '') || 
                                        []
                
                // Criar conversa com tags atualizadas
                const conversationWithTags = {
                  ...conversation,
                  tags: conversationTags.length > 0 ? conversationTags : conversation.tags
                }
                
                return (
                  <ConversationItem
                    key={conversation.id}
                    conversation={conversationWithTags}
                    isSelected={selectedContactId === conversation.contact.id}
                    onSelect={() => {
                      handleSelectConversation(conversation.contact.id)
                    }}
                    onToggleStar={() => handleToggleStar(conversation.contact.id)}
                    onToggleArchive={() => handleToggleArchive(conversation.contact.id)}
                    showChannelSource={selectedChannel === 'all'}
                    onPin={handlePinConversation}
                    onMute={handleMuteConversation}
                    onDelete={handleDeleteConversation}
                    onAddContact={handleAddContact}
                    onShare={handleShareConversation}
                    onExport={handleExportConversation}
                    onSave={handleSaveConversation}
                    onReport={handleReportConversation}
                    isPinned={pinnedConversations.has(conversation.id)}
                    isMuted={mutedConversations.has(conversation.id)}
                  />
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Main Content - Chat */}
      <div className="flex-1 flex flex-col bg-white dark:bg-gray-800 h-full max-h-full overflow-hidden">
        {selectedContactId ? (
          <>
            {/* Chat Header Fixo - Não rola */}
            <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {contact?.avatar_url ? (
                    <img
                      src={contact.avatar_url}
                      alt={contact.name || 'Avatar'}
                      className="h-10 w-10 rounded-full object-cover"
                      onError={(e) => {
                        // Fallback para iniciais se imagem falhar
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        if (target.nextElementSibling) {
                          (target.nextElementSibling as HTMLElement).style.display = 'flex';
                        }
                      }}
                    />
                  ) : null}
                  <div className={`h-10 w-10 rounded-full bg-green-500 flex items-center justify-center ${contact?.avatar_url ? 'hidden' : ''}`}>
                    <span className="text-white text-sm font-semibold">
                      {contact?.name?.split(' ').map(n => n[0]).join('') || '??'}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                      {contact?.name || 'Contato sem nome'}
                    </h3>
                    <div className="flex items-center space-x-2 flex-wrap">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {contact?.phone || 'Sem telefone'}
                      </span>
                      {(() => {
                        const conversation = conversations.find(c => c.contact.id === selectedContactId)
                        if (conversation?.isAITransferred) {
                          return (
                            <span className="text-xs text-purple-600 dark:text-purple-400">🤖 IA</span>
                          )
                        }
                        if (conversation?.channel) {
                          return (
                            <ChannelIndicator 
                              channel={conversation.channel} 
                              size="sm" 
                              showLabel={true}
                            />
                          )
                        }
                        return null
                      })()}
                    </div>
                  </div>
                </div>

                {/* Seletor de Pipeline Stage e Botão Editar - entre nome e ícones */}
                {selectedLead && (
                  <div className="flex items-center gap-2">
                    {leadLoading ? (
                      <div className="h-8 w-[180px] flex items-center justify-center">
                        <Loader2 className="h-3 w-3 animate-spin text-gray-400" />
                      </div>
                    ) : (
                      <>
                        <Select
                          value={selectedLead.pipeline_stage || 'new'}
                          onValueChange={handlePipelineStageChange}
                        >
                          <SelectTrigger className="h-8 w-[180px] text-xs">
                            <SelectValue placeholder="Selecionar estágio" />
                          </SelectTrigger>
                          <SelectContent>
                            {pipelineStages.map((stage) => (
                              <SelectItem key={stage.value} value={stage.value}>
                                {stage.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={handleOpenLeadModal}
                          title="Editar lead"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                )}
                
                <div className="flex items-center space-x-1">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-8 w-8 p-0"
                    onClick={handleCall}
                    title="Ligar"
                    disabled={!contact?.phone}
                  >
                    <Phone className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-8 w-8 p-0"
                    onClick={handleVideoCall}
                    title="Chamada de vídeo"
                    disabled={!contact?.phone}
                  >
                    <Video className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Chat Messages - Container com mensagens fixadas e scroll */}
            <div className="flex-1 flex flex-col bg-gray-100 dark:bg-gray-900 min-h-0">
              {/* Mensagens fixadas - Fixas no topo, fora do scroll */}
              {!conversationLoading && filteredMessages.some(m => pinnedMessages.has(m.id)) && (
                <div className="flex-shrink-0 border-b border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20">
                  <div className="max-w-4xl mx-auto">
                    <div className="flex items-center gap-2 py-2 px-4">
                      <Pin className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">Mensagens fixadas</span>
                    </div>
                    <div className="px-4 pb-2 space-y-2">
                      {filteredMessages
                        .filter(m => pinnedMessages.has(m.id))
                        .map((message) => (
                          <UnifiedMessageBubble
                            key={message.id}
                            message={{
                              ...message,
                              channel: conversations.find(c => c.contact.id === selectedContactId)?.channel || 'WHATSAPP'
                            }}
                            isOwn={message.direction === 'OUTBOUND'}
                            showChannel={false}
                            onReply={handleReply}
                            onForward={handleForward}
                            onCopy={handleCopy}
                            onStar={handleStar}
                            onDelete={handleDelete}
                            onDownload={handleDownload}
                            onView={handleView}
                            onReact={handleReact}
                            onPin={handlePinMessage}
                            isStarred={starredMessages.has(message.id)}
                            isPinned={pinnedMessages.has(message.id)}
                            reaction={messageReactions.get(message.id) || (message as any).media_info?.reaction}
                          />
                        ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Área scrollável - Apenas mensagens não fixadas */}
              <div className="flex-1 p-4 overflow-y-auto min-h-0">
                {conversationLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                  </div>
                ) : (
                  <div className="space-y-2 max-w-4xl mx-auto">
                    {/* Separador entre fixadas e não fixadas (só aparece se houver fixadas) */}
                    {filteredMessages.some(m => pinnedMessages.has(m.id)) && filteredMessages.some(m => !pinnedMessages.has(m.id)) && (
                      <div className="flex items-center gap-2 py-2 px-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Outras mensagens</span>
                      </div>
                    )}
                    
                    {/* Mensagens não fixadas */}
                    {filteredMessages
                      .filter(m => !pinnedMessages.has(m.id))
                      .map((message) => (
                        <UnifiedMessageBubble
                          key={message.id}
                          message={{
                            ...message,
                            channel: conversations.find(c => c.contact.id === selectedContactId)?.channel || 'WHATSAPP'
                          }}
                          isOwn={message.direction === 'OUTBOUND'}
                          showChannel={false}
                          onReply={handleReply}
                          onForward={handleForward}
                          onCopy={handleCopy}
                          onStar={handleStar}
                          onDelete={handleDelete}
                          onDownload={handleDownload}
                          onView={handleView}
                          onReact={handleReact}
                          onPin={handlePinMessage}
                          isStarred={starredMessages.has(message.id)}
                          isPinned={pinnedMessages.has(message.id)}
                          reaction={messageReactions.get(message.id) || (message as any).media_info?.reaction}
                        />
                      ))}
                    {/* Elemento invisível para rolagem automática */}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>
            </div>

            {/* Message Input Fixo - Não rola, fica acima do footer */}
            <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-700">
              <MessageInput
                onSendMessage={handleSendMessage}
                onSendMedia={handleSendMedia}
                onSendMediaWithProgress={handleSendMediaWithProgress}
                disabled={conversationLoading}
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-100 dark:bg-gray-900">
            <div className="text-center max-w-md mx-auto px-6">
              <div className="h-20 w-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="h-10 w-10 text-green-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Selecione uma conversa
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Escolha uma conversa da lista ao lado para começar a conversar
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Modal de Edição de Lead */}
      <LeadModal
        lead={leadForModal}
        isOpen={isLeadModalOpen}
        onClose={() => {
          setIsLeadModalOpen(false)
          setLeadForModal(null)
        }}
        onSave={handleUpdateLead}
        onLeadsUpdated={handleLeadsUpdated}
      />

      {/* Modal de Agendamento (igual ao CRM) */}
      <ScheduleMeetingModal
        isOpen={isScheduleMeetingModalOpen}
        onClose={() => {
          setIsScheduleMeetingModalOpen(false)
          setScheduleMeetingLeadId('')
          setScheduleMeetingLeadName('')
        }}
        onSchedule={handleScheduleMeeting}
        leadId={scheduleMeetingLeadId}
        leadName={scheduleMeetingLeadName}
      />

      {/* Menu de Salvamento de Conversa */}
      <SaveConversationMenu
        isOpen={saveMenuOpen}
        onClose={() => {
          setSaveMenuOpen(false)
          setSaveMenuConversationId(null)
        }}
        onSaveToComputer={handleSaveToComputer}
        onSaveToDrive={handleSaveToDrive}
        onSaveToDocuments={handleSaveToDocuments}
        isLoading={saveLoading}
      />

      {/* Menu de Download de Arquivo */}
      <DownloadFileMenu
        isOpen={downloadMenuOpen}
        onClose={() => {
          setDownloadMenuOpen(false)
          setDownloadFileInfo(null)
        }}
        onDownloadToComputer={handleDownloadToComputer}
        onDownloadToDrive={handleDownloadToDrive}
        onDownloadToDocuments={handleDownloadToDocuments}
        fileName={downloadFileInfo?.mediaInfo?.fileName}
        fileType={downloadFileInfo?.mediaInfo?.mimetype}
        isLoading={downloadLoading}
      />

      <DocumentAssociationDialog
        isOpen={documentAssociationOpen}
        onClose={() => {
          setDocumentAssociationOpen(false)
          setPendingFileBlob(null)
        }}
        onConfirm={handleDocumentAssociationConfirm}
        fileName={pendingFileBlob?.fileName || ''}
        organizationId={organizationId}
        isLoading={downloadLoading}
      />
    </div>
  )
}

