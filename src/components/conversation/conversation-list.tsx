/**
 * ConversationList - Enhanced conversation list with AI agent integration
 * Displays conversations with real-time updates and AI agent context
 */

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Search, 
  Filter, 
  MoreVertical,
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
  User,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useMessagesIntegrated } from '@/hooks/use-messages-integrated'
import { useConversationManagement } from '@/hooks/conversation/use-conversation-management'
import { useRealtimeConversations } from '@/hooks/conversation/use-realtime-conversations'
import { ConversationWithContext } from '@/types/conversation'
import { ConversationStatus } from '@/types/conversation'

interface ConversationListProps {
  organizationId?: string
  onSelectConversation?: (conversationId: string) => void
  selectedConversationId?: string
}

const channels = [
  { id: 'all', name: 'Todos', count: 0, color: 'bg-gray-500' },
  { id: 'WHATSAPP', name: 'WhatsApp Meta', count: 0, color: 'bg-green-500' },
  { id: 'WHATSAPP_WEB', name: 'WhatsApp Web', count: 0, color: 'bg-green-600' },
  { id: 'INSTAGRAM', name: 'Instagram', count: 0, color: 'bg-pink-500' },
  { id: 'EMAIL', name: 'Email', count: 0, color: 'bg-blue-500' },
  { id: 'MESSENGER', name: 'Messenger', count: 0, color: 'bg-blue-600' },
]

const statuses = [
  { id: 'all', name: 'Todos' },
  { id: 'unread', name: 'Não lidas' },
  { id: 'starred', name: 'Favoritas' },
  { id: 'archived', name: 'Arquivadas' },
  { id: 'ai_handling', name: 'IA Atendendo', icon: '🤖' },
  { id: 'human_handling', name: 'Humano Atendendo', icon: '👤' },
  { id: 'escalated', name: 'Escaladas', icon: '⚠️' },
]

const priorities = [
  { id: 'all', name: 'Todas' },
  { id: 'low', name: 'Baixa', color: 'bg-gray-500' },
  { id: 'normal', name: 'Normal', color: 'bg-blue-500' },
  { id: 'high', name: 'Alta', color: 'bg-orange-500' },
  { id: 'urgent', name: 'Urgente', color: 'bg-red-500' },
]

export function ConversationList({ 
  organizationId, 
  onSelectConversation, 
  selectedConversationId 
}: ConversationListProps) {
  const [selectedChannel, setSelectedChannel] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedPriority, setSelectedPriority] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  // Use integrated messages hook
  const {
    conversations,
    loading,
    error,
    toggleStar,
    toggleArchive,
    transferToHuman,
    transferToAI,
    conversationManagement,
    realtimeConversations
  } = useMessagesIntegrated(organizationId)

  // Real-time connection status
  const { isConnected, notifications } = realtimeConversations

  // Filter conversations based on selections
  const filteredConversations = conversations.filter(conversation => {
    // Channel filter
    if (selectedChannel !== 'all' && conversation.channel !== selectedChannel) {
      return false
    }

    // Status filter
    if (selectedStatus !== 'all') {
      switch (selectedStatus) {
        case 'unread':
          return conversation.unread_count > 0
        case 'starred':
          return conversation.contact.is_starred
        case 'archived':
          return conversation.contact.is_archived
        case 'ai_handling':
          return conversation.status === 'ai_handling'
        case 'human_handling':
          return conversation.status === 'human_handling'
        case 'escalated':
          return conversation.status === 'escalated'
        default:
          return true
      }
    }

    // Priority filter
    if (selectedPriority !== 'all' && conversation.priority !== selectedPriority) {
      return false
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        conversation.contact.name?.toLowerCase().includes(query) ||
        conversation.contact.phone?.includes(query) ||
        conversation.contact.email?.toLowerCase().includes(query) ||
        conversation.last_message?.content?.toLowerCase().includes(query)
      )
    }

    return true
  })

  // Get status icon
  const getStatusIcon = (status: ConversationStatus) => {
    switch (status) {
      case 'ai_handling':
        return <Bot className="h-4 w-4 text-blue-500" />
      case 'human_handling':
        return <User className="h-4 w-4 text-green-500" />
      case 'escalated':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case 'closed':
        return <CheckCircle className="h-4 w-4 text-gray-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-400" />
    }
  }

  // Get priority color
  const getPriorityColor = (priority: string) => {
    const priorityConfig = priorities.find(p => p.id === priority)
    return priorityConfig?.color || 'bg-gray-500'
  }

  // Format last message time
  const formatLastMessageTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInHours * 60)
      return `${diffInMinutes}m`
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h`
    } else {
      return date.toLocaleDateString()
    }
  }

  // Handle conversation selection
  const handleSelectConversation = (conversation: ConversationWithContext) => {
    onSelectConversation?.(conversation.id)
  }

  // Handle transfer to human
  const handleTransferToHuman = async (conversationId: string) => {
    try {
      await transferToHuman(conversationId, 'Transferido para atendimento humano')
    } catch (error) {
      console.error('Error transferring to human:', error)
    }
  }

  // Handle transfer to AI
  const handleTransferToAI = async (conversationId: string, agentId: string) => {
    try {
      await transferToAI(conversationId, agentId, 'Transferido para agente IA')
    } catch (error) {
      console.error('Error transferring to AI:', error)
    }
  }

  // Handle star toggle
  const handleToggleStar = async (conversation: ConversationWithContext) => {
    try {
      await toggleStar(conversation.contact_id)
    } catch (error) {
      console.error('Error toggling star:', error)
    }
  }

  // Handle archive toggle
  const handleToggleArchive = async (conversation: ConversationWithContext) => {
    try {
      await toggleArchive(conversation.contact_id)
    } catch (error) {
      console.error('Error toggling archive:', error)
    }
  }

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Conversas</h2>
          <div className="flex items-center gap-2">
            {/* Real-time status indicator */}
            <div className="flex items-center gap-1">
              {isConnected ? (
                <Wifi className="h-4 w-4 text-green-500" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-500" />
              )}
              <span className="text-xs text-gray-500">
                {isConnected ? 'Conectado' : 'Desconectado'}
              </span>
            </div>
            
            {/* Notifications count */}
            {notifications.length > 0 && (
              <Badge variant="destructive" className="text-xs">
                {notifications.length}
              </Badge>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar conversas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2"
          >
            <Filter className="h-4 w-4" />
            Filtros
          </Button>
          
          {showFilters && (
            <div className="flex items-center gap-2">
              {/* Channel filter */}
              <select
                value={selectedChannel}
                onChange={(e) => setSelectedChannel(e.target.value)}
                className="text-sm border border-gray-300 rounded px-2 py-1"
              >
                {channels.map(channel => (
                  <option key={channel.id} value={channel.id}>
                    {channel.name}
                  </option>
                ))}
              </select>

              {/* Status filter */}
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="text-sm border border-gray-300 rounded px-2 py-1"
              >
                {statuses.map(status => (
                  <option key={status.id} value={status.id}>
                    {status.icon} {status.name}
                  </option>
                ))}
              </select>

              {/* Priority filter */}
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="text-sm border border-gray-300 rounded px-2 py-1"
              >
                {priorities.map(priority => (
                  <option key={priority.id} value={priority.id}>
                    {priority.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-32 text-red-500">
            <XCircle className="h-6 w-6 mr-2" />
            Erro ao carregar conversas
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-gray-500">
            <MessageSquare className="h-6 w-6 mr-2" />
            Nenhuma conversa encontrada
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {filteredConversations.map((conversation) => (
              <div
                key={conversation.id}
                className={cn(
                  "p-3 rounded-lg cursor-pointer transition-colors",
                  "hover:bg-gray-50 border border-transparent",
                  selectedConversationId === conversation.id && "bg-blue-50 border-blue-200"
                )}
                onClick={() => handleSelectConversation(conversation)}
              >
                <div className="flex items-start gap-3">
                  {/* Avatar */}
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                      {conversation.contact.avatar_url ? (
                        <img
                          src={conversation.contact.avatar_url}
                          alt={conversation.contact.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <User className="h-5 w-5 text-gray-500" />
                      )}
                    </div>
                    
                    {/* Status indicator */}
                    <div className="absolute -bottom-1 -right-1">
                      {getStatusIcon(conversation.status)}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-medium text-gray-900 truncate">
                        {conversation.contact.name || 'Contato sem nome'}
                      </h3>
                      <div className="flex items-center gap-1">
                        {/* Priority indicator */}
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          getPriorityColor(conversation.priority)
                        )} />
                        
                        {/* Time */}
                        <span className="text-xs text-gray-500">
                          {conversation.last_message?.created_at && 
                            formatLastMessageTime(conversation.last_message.created_at)
                          }
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mb-1">
                      {/* Channel */}
                      <Badge variant="outline" className="text-xs">
                        {conversation.channel}
                      </Badge>
                      
                      {/* Agent */}
                      {conversation.agent && (
                        <Badge variant="secondary" className="text-xs">
                          <Bot className="h-3 w-3 mr-1" />
                          {conversation.agent.name}
                        </Badge>
                      )}
                    </div>

                    {/* Last message */}
                    <p className="text-sm text-gray-600 truncate">
                      {conversation.last_message?.content || 'Nenhuma mensagem'}
                    </p>

                    {/* Unread count */}
                    {conversation.unread_count > 0 && (
                      <div className="flex items-center justify-between mt-1">
                        <Badge variant="destructive" className="text-xs">
                          {conversation.unread_count} não lidas
                        </Badge>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleToggleStar(conversation)
                      }}
                      className={cn(
                        "h-8 w-8 p-0",
                        conversation.contact.is_starred && "text-yellow-500"
                      )}
                    >
                      <Star className="h-4 w-4" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleToggleArchive(conversation)
                      }}
                      className="h-8 w-8 p-0"
                    >
                      <Archive className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

