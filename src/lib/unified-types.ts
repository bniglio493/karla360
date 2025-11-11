// Tipos unificados para inbox multi-canal
export type ChannelType = 'WHATSAPP' | 'WHATSAPP_WEB' | 'BAILEYS' | 'INSTAGRAM' | 'MESSENGER' | 'EMAIL' | 'TELEGRAM' | 'DISCORD'

export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'document' | 'sticker' | 'location' | 'contact' | 'list' | 'buttons' | 'reaction' | 'voice' | 'unknown'

export type MessageStatus = 'sent' | 'delivered' | 'read' | 'failed'

export type ConversationStatus = 'active' | 'archived' | 'starred' | 'ai_transferred'

export interface MediaInfo {
  mimetype?: string
  fileLength?: number
  fileName?: string
  url?: string
  storage_path?: string // Caminho no Supabase Storage
  mediaKey?: string
  seconds?: number
  thumbnail?: string
  // Para localização
  latitude?: number
  longitude?: number
  name?: string
  address?: string
  // Para contatos
  displayName?: string
  vcard?: string
  // Para listas e botões
  description?: string
  buttonText?: string
  sections?: any[]
  buttons?: any[]
  // Para reações
  text?: string
  key?: any
}

export interface UnifiedMessage {
  id: string
  external_id: string
  contact_id: string
  contact_phone: string
  channel: ChannelType
  content: string
  message_type: MessageType
  media_info?: MediaInfo
  direction: 'in' | 'out'
  status: MessageStatus
  created_at: string
  updated_at: string
  created_by: string
  updated_by: string
  organization_id: string
  thread_id?: string
  agent_id?: string
  conversation_id?: string
}

export interface UnifiedContact {
  id: string
  name: string
  phone?: string
  email?: string
  avatar_url?: string
  created_at: string
  updated_at: string
  created_by: string
  updated_by: string
  organization_id: string
  is_active: boolean
  last_contacted_at?: string
  metadata: Record<string, any>
  source?: ChannelType
  tags?: string[]
  // Status online (quando disponível)
  is_online?: boolean
  last_seen?: string
}

export interface UnifiedConversation {
  id: string
  contact: UnifiedContact
  channel: ChannelType
  lastMessage?: {
    id: string
    content: string
    created_at: string
    direction: 'INBOUND' | 'OUTBOUND'
    channel: ChannelType
    message_type?: MessageType
    media_info?: MediaInfo
  }
  unreadCount: number
  isStarred: boolean
  isArchived: boolean
  isAITransferred: boolean
  lead: {
    score: number
    status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost'
    intent: 'unknown' | 'information' | 'purchase' | 'support' | 'complaint'
  }
  tags: string[]
  source: ChannelType
  status: ConversationStatus
  created_at: string
  updated_at: string
  // Agente atribuído
  assigned_agent?: {
    id: string
    name: string
    avatar_url?: string
  }
  // Métricas
  message_count: number
  response_time_avg?: number
  last_activity: string
}

export interface ChannelConfig {
  id: ChannelType
  name: string
  displayName: string
  color: string
  icon: string
  isActive: boolean
  isConnected: boolean
  lastSync?: string
  messageCount: number
  unreadCount: number
  // Configurações específicas do canal
  config?: Record<string, any>
}

export interface AgentConfig {
  id: string
  name: string
  avatar_url?: string
  isActive: boolean
  isOnline: boolean
  assignedChannels: ChannelType[]
  currentLoad: number
  maxLoad: number
  performance: {
    messagesHandled: number
    responseTimeAvg: number
    satisfactionScore: number
  }
  lastActivity: string
}

// Configurações de canais
export const CHANNEL_CONFIGS: Record<ChannelType, Omit<ChannelConfig, 'isActive' | 'isConnected' | 'lastSync' | 'messageCount' | 'unreadCount' | 'config'>> = {
  WHATSAPP: {
    id: 'WHATSAPP',
    name: 'WhatsApp Meta',
    displayName: 'WhatsApp',
    color: '#25D366',
    icon: '📱'
  },
  WHATSAPP_WEB: {
    id: 'WHATSAPP_WEB',
    name: 'WhatsApp Web',
    displayName: 'WhatsApp Web',
    color: '#128C7E',
    icon: '💻'
  },
  BAILEYS: {
    id: 'BAILEYS',
    name: 'Baileys',
    displayName: 'Baileys',
    color: '#075E54',
    icon: '🔧'
  },
  INSTAGRAM: {
    id: 'INSTAGRAM',
    name: 'Instagram',
    displayName: 'Instagram',
    color: '#E4405F',
    icon: '📸'
  },
  MESSENGER: {
    id: 'MESSENGER',
    name: 'Messenger',
    displayName: 'Messenger',
    color: '#0084FF',
    icon: '💬'
  },
  EMAIL: {
    id: 'EMAIL',
    name: 'Email',
    displayName: 'Email',
    color: '#6B7280',
    icon: '📧'
  },
  TELEGRAM: {
    id: 'TELEGRAM',
    name: 'Telegram',
    displayName: 'Telegram',
    color: '#0088CC',
    icon: '✈️'
  },
  DISCORD: {
    id: 'DISCORD',
    name: 'Discord',
    displayName: 'Discord',
    color: '#5865F2',
    icon: '🎮'
  }
}

// Utilitários
export function getChannelConfig(channel: ChannelType): ChannelConfig {
  const base = CHANNEL_CONFIGS[channel]
  return {
    ...base,
    isActive: false,
    isConnected: false,
    messageCount: 0,
    unreadCount: 0
  }
}

export function getChannelColor(channel: ChannelType): string {
  return CHANNEL_CONFIGS[channel]?.color || '#6B7280'
}

export function getChannelIcon(channel: ChannelType): string {
  return CHANNEL_CONFIGS[channel]?.icon || '📱'
}

export function formatChannelName(channel: ChannelType): string {
  return CHANNEL_CONFIGS[channel]?.displayName || channel
}
