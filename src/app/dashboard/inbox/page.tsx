'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  MessageSquare, 
  Search, 
  Filter, 
  MoreVertical,
  Phone,
  Video,
  Mail,
  Send,
  Paperclip,
  Smile,
  Clock,
  Check,
  CheckCheck,
  Star,
  Archive,
  Trash2
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Mock data - em produção viria do banco de dados
const conversations = [
  {
    id: '1',
    contact: {
      name: 'João Silva',
      phone: '+55 11 99999-9999',
      avatar: null,
      lastSeen: '2 min atrás',
    },
    channel: 'whatsapp',
    lastMessage: {
      content: 'Olá, gostaria de saber mais sobre o apartamento de 3 quartos',
      timestamp: '14:32',
      direction: 'inbound',
      status: 'read',
    },
    unreadCount: 0,
    isStarred: false,
    isArchived: false,
    lead: {
      score: 85,
      status: 'qualified',
      intent: 'buy',
    },
    tags: ['apartamento', '3-quartos'],
  },
  {
    id: '2',
    contact: {
      name: 'Maria Santos',
      phone: '+55 11 88888-8888',
      avatar: null,
      lastSeen: '5 min atrás',
    },
    channel: 'instagram',
    lastMessage: {
      content: 'Qual o valor do condomínio?',
      timestamp: '14:28',
      direction: 'inbound',
      status: 'delivered',
    },
    unreadCount: 1,
    isStarred: true,
    isArchived: false,
    lead: {
      score: 72,
      status: 'new',
      intent: 'rent',
    },
    tags: ['condomínio', 'valor'],
  },
  {
    id: '3',
    contact: {
      name: 'Carlos Costa',
      phone: '+55 11 77777-7777',
      avatar: null,
      lastSeen: '1 hora atrás',
    },
    channel: 'email',
    lastMessage: {
      content: 'Obrigado pelo contato. Vou analisar a proposta.',
      timestamp: '13:45',
      direction: 'outbound',
      status: 'sent',
    },
    unreadCount: 0,
    isStarred: false,
    isArchived: false,
    lead: {
      score: 95,
      status: 'negotiation',
      intent: 'buy',
    },
    tags: ['proposta', 'negociação'],
  },
  {
    id: '4',
    contact: {
      name: 'Ana Oliveira',
      phone: '+55 11 66666-6666',
      avatar: null,
      lastSeen: '2 horas atrás',
    },
    channel: 'messenger',
    lastMessage: {
      content: 'Preciso de mais informações sobre o financiamento',
      timestamp: '12:15',
      direction: 'inbound',
      status: 'read',
    },
    unreadCount: 0,
    isStarred: false,
    isArchived: true,
    lead: {
      score: 68,
      status: 'qualified',
      intent: 'buy',
    },
    tags: ['financiamento', 'informações'],
  },
]

const channels = [
  { id: 'all', name: 'Todos', count: 4, color: 'bg-gray-500' },
  { id: 'whatsapp', name: 'WhatsApp', count: 1, color: 'bg-green-500' },
  { id: 'instagram', name: 'Instagram', count: 1, color: 'bg-pink-500' },
  { id: 'email', name: 'Email', count: 1, color: 'bg-blue-500' },
  { id: 'messenger', name: 'Messenger', count: 1, color: 'bg-blue-600' },
]

const statuses = [
  { id: 'all', name: 'Todos' },
  { id: 'unread', name: 'Não lidas' },
  { id: 'starred', name: 'Favoritas' },
  { id: 'archived', name: 'Arquivadas' },
]

export default function InboxPage() {
  const [selectedConversation, setSelectedConversation] = useState(conversations[0])
  const [selectedChannel, setSelectedChannel] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [newMessage, setNewMessage] = useState('')

  const filteredConversations = conversations.filter(conversation => {
    const matchesChannel = selectedChannel === 'all' || conversation.channel === selectedChannel
    const matchesStatus = selectedStatus === 'all' || 
      (selectedStatus === 'unread' && conversation.unreadCount > 0) ||
      (selectedStatus === 'starred' && conversation.isStarred) ||
      (selectedStatus === 'archived' && conversation.isArchived)
    const matchesSearch = searchQuery === '' || 
      conversation.contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conversation.lastMessage.content.toLowerCase().includes(searchQuery.toLowerCase())
    
    return matchesChannel && matchesStatus && matchesSearch
  })

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'whatsapp':
        return <MessageSquare className="h-4 w-4" />
      case 'instagram':
        return <MessageSquare className="h-4 w-4" />
      case 'email':
        return <Mail className="h-4 w-4" />
      case 'messenger':
        return <MessageSquare className="h-4 w-4" />
      default:
        return <MessageSquare className="h-4 w-4" />
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <Check className="h-4 w-4 text-gray-400" />
      case 'delivered':
        return <CheckCheck className="h-4 w-4 text-gray-400" />
      case 'read':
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

  return (
    <div className="h-[calc(100vh-8rem)] flex">
      {/* Sidebar - Conversations List */}
      <div className="w-1/3 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Conversas</h2>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filtros
            </Button>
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

          {/* Channel Filters */}
          <div className="flex space-x-2 mb-4">
            {channels.map((channel) => (
              <Button
                key={channel.id}
                variant={selectedChannel === channel.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedChannel(channel.id)}
                className="text-xs"
              >
                <div className={cn("w-2 h-2 rounded-full mr-2", channel.color)} />
                {channel.name}
                {channel.count > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {channel.count}
                  </Badge>
                )}
              </Button>
            ))}
          </div>

          {/* Status Filters */}
          <div className="flex space-x-2">
            {statuses.map((status) => (
              <Button
                key={status.id}
                variant={selectedStatus === status.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedStatus(status.id)}
                className="text-xs"
              >
                {status.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.map((conversation) => (
            <div
              key={conversation.id}
              className={cn(
                'p-4 border-b border-gray-100 dark:border-gray-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors',
                selectedConversation.id === conversation.id && 'bg-blue-50 dark:bg-blue-900/20'
              )}
              onClick={() => setSelectedConversation(conversation)}
            >
              <div className="flex items-start space-x-3">
                <div className="relative">
                  <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
                    <span className="text-primary-foreground text-sm font-medium">
                      {conversation.contact.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  {conversation.unreadCount > 0 && (
                    <div className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-medium">
                        {conversation.unreadCount}
                      </span>
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {conversation.contact.name}
                    </h3>
                    <div className="flex items-center space-x-1">
                      {conversation.isStarred && (
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      )}
                      {getChannelIcon(conversation.channel)}
                    </div>
                  </div>
                  
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {conversation.contact.phone}
                  </p>
                  
                  <p className="text-sm text-gray-600 dark:text-gray-300 truncate mt-1">
                    {conversation.lastMessage.content}
                  </p>
                  
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant="secondary" 
                        className={cn("text-xs", getLeadStatusColor(conversation.lead.status))}
                      >
                        {conversation.lead.status}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        Score: {conversation.lead.score}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1">
                      {getStatusIcon(conversation.lastMessage.status)}
                      <span className="text-xs text-gray-500">
                        {conversation.lastMessage.timestamp}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content - Chat */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
                <span className="text-primary-foreground text-sm font-medium">
                  {selectedConversation.contact.name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {selectedConversation.contact.name}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedConversation.contact.phone} • {selectedConversation.contact.lastSeen}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Phone className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Video className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-4 overflow-y-auto bg-gray-50 dark:bg-gray-900">
          <div className="space-y-4">
            {/* Mock messages */}
            <div className="flex justify-end">
              <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-lg bg-primary text-primary-foreground">
                <p className="text-sm">Olá! Como posso ajudá-lo hoje?</p>
                <p className="text-xs opacity-70 mt-1">14:30</p>
              </div>
            </div>
            
            <div className="flex justify-start">
              <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                <p className="text-sm">{selectedConversation.lastMessage.content}</p>
                <p className="text-xs text-gray-500 mt-1">{selectedConversation.lastMessage.timestamp}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Message Input */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Paperclip className="h-4 w-4" />
            </Button>
            <div className="flex-1 relative">
              <Input
                placeholder="Digite sua mensagem..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="pr-10"
              />
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 transform -translate-y-1/2"
              >
                <Smile className="h-4 w-4" />
              </Button>
            </div>
            <Button size="sm">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

