'use client'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { 
  MessageSquare, 
  Mail, 
  Star, 
  Archive,
  Check,
  CheckCheck,
  Clock,
  Pin,
  BellOff,
  Bell
} from 'lucide-react'
import { Database } from '@/lib/database.types'
import { ChannelIndicator } from './channel-indicator'
import { ConversationActions } from './conversation-actions'
import { ChannelType } from '@/lib/unified-types'

type Contact = Database['public']['Tables']['contacts']['Row']
type Message = Database['public']['Tables']['messages']['Row']

interface Conversation {
  id: string
  contact: Contact
  channel: ChannelType
  lastMessage: (Message & { 
    reaction?: string | null
    media_info?: any
  }) | null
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
  source?: ChannelType
}

interface ConversationItemProps {
  conversation: Conversation
  isSelected: boolean
  onSelect: () => void
  onToggleStar: () => void
  onToggleArchive: () => void
  showChannelSource?: boolean
  onPin?: (conversationId: string) => void
  onMute?: (conversationId: string) => void
  onDelete?: (conversationId: string) => void
  onAddContact?: (conversationId: string) => void
  onShare?: (conversationId: string) => void
  onExport?: (conversationId: string) => void
  onReport?: (conversationId: string) => void
  isPinned?: boolean
  isMuted?: boolean
}

export function ConversationItem({ 
  conversation, 
  isSelected, 
  onSelect, 
  onToggleStar, 
  onToggleArchive,
  showChannelSource = false,
  onPin,
  onMute,
  onDelete,
  onAddContact,
  onShare,
  onExport,
  onReport,
  onSettings,
  isPinned = false,
  isMuted = false
}: ConversationItemProps) {
  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'WHATSAPP':
        return <MessageSquare className="h-4 w-4 text-green-500" />
      case 'WHATSAPP_WEB':
        return <MessageSquare className="h-4 w-4 text-green-600" />
      case 'INSTAGRAM':
        return <MessageSquare className="h-4 w-4 text-pink-500" />
      case 'EMAIL':
        return <Mail className="h-4 w-4 text-blue-500" />
      case 'MESSENGER':
        return <MessageSquare className="h-4 w-4 text-blue-600" />
      default:
        return <MessageSquare className="h-4 w-4" />
    }
  }

  const getChannelName = (channel: string) => {
    switch (channel) {
      case 'WHATSAPP':
        return 'WhatsApp Meta'
      case 'WHATSAPP_WEB':
        return 'WhatsApp Web'
      case 'INSTAGRAM':
        return 'Instagram'
      case 'EMAIL':
        return 'Email'
      case 'MESSENGER':
        return 'Messenger'
      default:
        return channel
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'SENT':
        return <Check className="h-4 w-4 text-gray-400" />
      case 'DELIVERED':
        return <CheckCheck className="h-4 w-4 text-gray-400" />
      case 'READ':
        return <CheckCheck className="h-4 w-4 text-blue-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-400" />
    }
  }

  const getLeadStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'qualified':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'negotiation':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'won':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }


  const formatTime = (timestamp: string) => {
    if (!timestamp) return 'agora'
    
    const now = new Date()
    const messageTime = new Date(timestamp)
    
    // Verificar se a data é válida
    if (isNaN(messageTime.getTime())) {
      console.warn('Data inválida:', timestamp)
      return 'agora'
    }
    
    const diffInHours = (now.getTime() - messageTime.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 1) {
      return 'agora'
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h atrás`
    } else {
      return messageTime.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit'
      })
    }
  }

  return (
    <div
      className={cn(
        'px-4 py-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-l-4 border-transparent group relative',
        isSelected && 'bg-green-50 dark:bg-green-900/20 border-l-green-500'
      )}
      onClick={onSelect}
    >
      <div className="flex items-center space-x-3">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          {conversation.contact.avatar_url ? (
            <img
              src={conversation.contact.avatar_url}
              alt={conversation.contact.name}
              className="h-12 w-12 rounded-full object-cover"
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
          <div className={`h-12 w-12 rounded-full bg-green-500 flex items-center justify-center ${conversation.contact.avatar_url ? 'hidden' : ''}`}>
            <span className="text-white text-sm font-semibold">
              {conversation.contact.name?.split(' ').map(n => n[0]).join('') || '??'}
            </span>
          </div>
          {conversation.unreadCount > 0 && (
            <div className="absolute -top-1 -right-1 h-5 w-5 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">
                {conversation.unreadCount}
              </span>
            </div>
          )}
        </div>
        
        {/* Conteúdo da conversa */}
        <div className="flex-1 min-w-0 pr-10">
          {/* Nome e tempo */}
          <div className="flex items-center justify-between mb-1 gap-2">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate flex-1 min-w-0">
              {conversation.contact.name || 'Contato sem nome'}
            </h3>
            <div className="flex items-center space-x-1 flex-shrink-0">
              {conversation.isStarred && (
                <Star 
                  className="h-4 w-4 text-yellow-500 fill-current cursor-pointer hover:text-yellow-600 flex-shrink-0" 
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleStar()
                  }}
                />
              )}
              <span className="text-xs text-gray-500 font-medium whitespace-nowrap">
                {conversation.lastMessage ? formatTime(conversation.lastMessage.created_at) : ''}
              </span>
            </div>
          </div>
          
          {/* Última mensagem e indicadores */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center space-x-2 flex-1 min-w-0">
              {/* Reação (emoji) antes do texto - padrão WhatsApp */}
              {conversation.lastMessage?.reaction && (
                <span className="text-base flex-shrink-0" title={`Reação: ${conversation.lastMessage.reaction}`}>
                  {conversation.lastMessage.reaction}
                </span>
              )}
              <p className="text-sm text-gray-600 dark:text-gray-300 truncate flex-1 min-w-0">
                {conversation.lastMessage?.content || 'Nenhuma mensagem'}
              </p>
              {conversation.lastMessage && getStatusIcon(conversation.lastMessage.status)}
            </div>
            <div className="flex items-center space-x-1 flex-shrink-0">
              {conversation.isAITransferred && (
                <span className="text-xs" title="Transferida da IA">🤖</span>
              )}
              <ChannelIndicator 
                channel={conversation.channel} 
                size="sm" 
                showLabel={showChannelSource}
              />
            </div>
          </div>
          
          {/* Tags do Lead */}
          {conversation.tags && conversation.tags.length > 0 && (
            <div className="flex items-center gap-1 flex-wrap mt-1">
              {conversation.tags.map((tag, index) => {
                // Destacar tags "IA" e "Manual"
                const isIATag = tag.toLowerCase().includes('ia') || tag.toLowerCase().includes('ai')
                const isManualTag = tag.toLowerCase().includes('manual')
                
                return (
                  <Badge
                    key={index}
                    variant="outline"
                    className={cn(
                      "text-xs px-1.5 py-0.5",
                      isIATag && "bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800",
                      isManualTag && "bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800",
                      !isIATag && !isManualTag && "bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700"
                    )}
                  >
                    {tag}
                  </Badge>
                )
              })}
            </div>
          )}
        </div>

        {/* Ações de conversa */}
        <div className="absolute top-2 right-2 z-20 pointer-events-auto flex flex-col items-end gap-1">
          {/* Menu 3 pontinhos */}
          <div className="opacity-30 hover:opacity-100 group-hover:opacity-100 transition-opacity">
            <ConversationActions
              conversationId={conversation.id}
              isStarred={conversation.isStarred}
              isArchived={conversation.isArchived}
              isPinned={isPinned}
              isMuted={isMuted}
              onStar={onToggleStar}
              onArchive={onToggleArchive}
              onPin={onPin}
              onMute={onMute}
              onDelete={onDelete}
              onAddContact={onAddContact}
              onShare={onShare}
              onExport={onExport}
              onReport={onReport}
            />
          </div>
          
          {/* Ações rápidas visíveis - abaixo dos 3 pontinhos - apenas quando ativas */}
          {(isPinned || conversation.isStarred || isMuted || conversation.isArchived) && (
            <div className="flex items-center gap-1">
              {/* Fixar - apenas quando fixado */}
              {isPinned && onPin && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onPin(conversation.id)
                  }}
                  className="p-1.5 rounded-full shadow-sm border transition-colors bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30"
                  title="Desfixar conversa"
                >
                  <Pin className="h-3.5 w-3.5 fill-current" />
                </button>
              )}
              
              {/* Favoritar - apenas quando favoritado */}
              {conversation.isStarred && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleStar()
                  }}
                  className="p-1.5 rounded-full shadow-sm border transition-colors bg-yellow-50 dark:bg-yellow-900/20 border-yellow-300 dark:border-yellow-700 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-100 dark:hover:bg-yellow-900/30"
                  title="Desfavoritar conversa"
                >
                  <Star className="h-3.5 w-3.5 fill-current" />
                </button>
              )}
              
              {/* Silenciar - apenas quando silenciado */}
              {isMuted && onMute && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onMute(conversation.id)
                  }}
                  className="p-1.5 rounded-full shadow-sm border transition-colors bg-red-50 dark:bg-red-900/20 border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30"
                  title="Ativar notificações"
                >
                  <BellOff className="h-3.5 w-3.5" />
                </button>
              )}
              
              {/* Arquivar - apenas quando arquivado */}
              {conversation.isArchived && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleArchive()
                  }}
                  className="p-1.5 rounded-full shadow-sm border transition-colors bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                  title="Desarquivar conversa"
                >
                  <Archive className="h-3.5 w-3.5 fill-current" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
