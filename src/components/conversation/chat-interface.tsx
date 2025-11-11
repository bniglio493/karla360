/**
 * ChatInterface - Unified chat interface with AI agent integration
 * Provides a complete chat experience with real-time updates and AI agent context
 */

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  Send, 
  Paperclip, 
  Smile, 
  MoreVertical,
  Phone,
  Video,
  Mail,
  Star,
  Archive,
  Bot,
  User,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  Wifi,
  WifiOff,
  Settings,
  MessageSquare,
  Zap,
  Brain,
  Target,
  Timer,
  TrendingUp,
  TrendingDown
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useMessagesIntegrated } from '@/hooks/use-messages-integrated'
import { useConversationManagement } from '@/hooks/conversation/use-conversation-management'
import { useAgentRouting } from '@/hooks/conversation/use-agent-routing'
import { useRealtimeConversations } from '@/hooks/conversation/use-realtime-conversations'
import { ConversationWithContext } from '@/types/conversation'
import { Message } from '@/types/crm'

interface ChatInterfaceProps {
  conversationId?: string
  organizationId?: string
  onConversationChange?: (conversation: ConversationWithContext | null) => void
  className?: string
}

export function ChatInterface({ 
  conversationId, 
  organizationId,
  onConversationChange,
  className 
}: ChatInterfaceProps) {
  const [message, setMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [showAgentInfo, setShowAgentInfo] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Hooks
  const {
    conversations,
    loading,
    error,
    sendMessage,
    getMessages,
    transferToHuman,
    transferToAI,
    conversationManagement,
    agentRouting,
    realtimeConversations
  } = useMessagesIntegrated(organizationId)

  const {
    isConnected,
    notifications
  } = realtimeConversations

  // Get current conversation
  const currentConversation = conversations.find(c => c.id === conversationId)
  const [messages, setMessages] = useState<Message[]>([])
  const [messagesLoading, setMessagesLoading] = useState(false)

  // Load messages when conversation changes
  useEffect(() => {
    if (conversationId) {
      loadMessages()
    }
  }, [conversationId])

  // Notify parent of conversation change
  useEffect(() => {
    onConversationChange?.(currentConversation || null)
  }, [currentConversation, onConversationChange])

  // Auto-scroll to bottom
  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Load messages for current conversation
  const loadMessages = async () => {
    if (!conversationId) return

    try {
      setMessagesLoading(true)
      const conversationMessages = await getMessages(conversationId)
      setMessages(conversationMessages)
    } catch (error) {
      console.error('Error loading messages:', error)
    } finally {
      setMessagesLoading(false)
    }
  }

  // Send message
  const handleSendMessage = async () => {
    if (!message.trim() || !currentConversation) return

    try {
      setIsTyping(true)
      await sendMessage(
        currentConversation.contact_id,
        message,
        currentConversation.channel
      )
      setMessage('')
      await loadMessages() // Reload messages
    } catch (error) {
      console.error('Error sending message:', error)
    } finally {
      setIsTyping(false)
    }
  }

  // Handle key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  // Format message time
  const formatMessageTime = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  // Get message status icon
  const getMessageStatusIcon = (status: string) => {
    switch (status) {
      case 'SENT':
        return <CheckCircle className="h-4 w-4 text-gray-400" />
      case 'DELIVERED':
        return <CheckCircle className="h-4 w-4 text-blue-500" />
      case 'READ':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'FAILED':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-400" />
    }
  }

  // Handle transfer to human
  const handleTransferToHuman = async () => {
    if (!currentConversation) return

    try {
      await transferToHuman(currentConversation.id, 'Transferido para atendimento humano')
    } catch (error) {
      console.error('Error transferring to human:', error)
    }
  }

  // Handle transfer to AI
  const handleTransferToAI = async (agentId: string) => {
    if (!currentConversation) return

    try {
      await transferToAI(currentConversation.id, agentId, 'Transferido para agente IA')
    } catch (error) {
      console.error('Error transferring to AI:', error)
    }
  }

  if (!conversationId) {
    return (
      <div className={cn("flex items-center justify-center h-full bg-gray-50", className)}>
        <div className="text-center text-gray-500">
          <MessageSquare className="h-12 w-12 mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Selecione uma conversa</h3>
          <p className="text-sm">Escolha uma conversa para começar a conversar</p>
        </div>
      </div>
    )
  }

  if (!currentConversation) {
    return (
      <div className={cn("flex items-center justify-center h-full bg-gray-50", className)}>
        <div className="text-center text-gray-500">
          <AlertCircle className="h-12 w-12 mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Conversa não encontrada</h3>
          <p className="text-sm">A conversa selecionada não foi encontrada</p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col h-full bg-white", className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center gap-3">
          {/* Contact Avatar */}
          <Avatar className="h-10 w-10">
            <AvatarImage src={currentConversation.contact.avatar_url || undefined} />
            <AvatarFallback>
              {currentConversation.contact.name?.charAt(0) || 'C'}
            </AvatarFallback>
          </Avatar>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold text-gray-900">
              {currentConversation.contact.name || 'Contato sem nome'}
            </h3>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {currentConversation.channel}
              </Badge>
              {currentConversation.agent && (
                <Badge variant="secondary" className="text-xs">
                  <Bot className="h-3 w-3 mr-1" />
                  {currentConversation.agent.name}
                </Badge>
              )}
              <Badge 
                variant={currentConversation.status === 'ai_handling' ? 'default' : 'secondary'}
                className="text-xs"
              >
                {currentConversation.status === 'ai_handling' ? 'IA Atendendo' :
                 currentConversation.status === 'human_handling' ? 'Humano Atendendo' :
                 currentConversation.status === 'escalated' ? 'Escalada' :
                 'Fechada'}
              </Badge>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Connection Status */}
          <div className="flex items-center gap-1">
            {isConnected ? (
              <Wifi className="h-4 w-4 text-green-500" />
            ) : (
              <WifiOff className="h-4 w-4 text-red-500" />
            )}
          </div>

          {/* Notifications */}
          {notifications.length > 0 && (
            <Badge variant="destructive" className="text-xs">
              {notifications.length}
            </Badge>
          )}

          {/* Transfer Actions */}
          {currentConversation.status === 'ai_handling' && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleTransferToHuman}
              className="text-xs"
            >
              <User className="h-3 w-3 mr-1" />
              Transferir para Humano
            </Button>
          )}

          {currentConversation.status === 'human_handling' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAgentInfo(true)}
              className="text-xs"
            >
              <Bot className="h-3 w-3 mr-1" />
              Transferir para IA
            </Button>
          )}

          {/* More Actions */}
          <Button variant="ghost" size="sm">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messagesLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center py-8 text-gray-500">
            <MessageSquare className="h-8 w-8 mr-2" />
            Nenhuma mensagem ainda
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex gap-3",
                msg.direction === 'OUTBOUND' ? "justify-end" : "justify-start"
              )}
            >
              {msg.direction === 'INBOUND' && (
                <Avatar className="h-8 w-8">
                  <AvatarImage src={currentConversation.contact.avatar_url || undefined} />
                  <AvatarFallback>
                    {currentConversation.contact.name?.charAt(0) || 'C'}
                  </AvatarFallback>
                </Avatar>
              )}

              <div
                className={cn(
                  "max-w-xs lg:max-w-md px-4 py-2 rounded-lg",
                  msg.direction === 'OUTBOUND'
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-gray-900"
                )}
              >
                <p className="text-sm">{msg.content}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className={cn(
                    "text-xs",
                    msg.direction === 'OUTBOUND' ? "text-blue-100" : "text-gray-500"
                  )}>
                    {formatMessageTime(msg.created_at)}
                  </span>
                  {msg.direction === 'OUTBOUND' && (
                    <div className="ml-2">
                      {getMessageStatusIcon(msg.status)}
                    </div>
                  )}
                </div>
              </div>

              {msg.direction === 'OUTBOUND' && (
                <Avatar className="h-8 w-8">
                  <AvatarFallback>
                    <User className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))
        )}
        
        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex gap-3 justify-start">
            <Avatar className="h-8 w-8">
              <AvatarFallback>
                <Bot className="h-4 w-4" />
              </AvatarFallback>
            </Avatar>
            <div className="bg-gray-100 rounded-lg px-4 py-2">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Paperclip className="h-4 w-4" />
          </Button>
          
          <div className="flex-1 relative">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Digite sua mensagem..."
              className="pr-10"
              disabled={isTyping}
            />
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
            >
              <Smile className="h-4 w-4" />
            </Button>
          </div>

          <Button
            onClick={handleSendMessage}
            disabled={!message.trim() || isTyping}
            className="h-8 w-8 p-0"
          >
            {isTyping ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Agent Info Modal */}
      {showAgentInfo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Transferir para Agente IA</h3>
            <p className="text-gray-600 mb-4">
              Selecione um agente IA para transferir esta conversa:
            </p>
            
            {/* Available Agents List */}
            <div className="space-y-2 mb-4">
              {agentRouting.availableAgents.map(agent => (
                <div
                  key={agent.agent_id}
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                  onClick={() => {
                    handleTransferToAI(agent.agent_id)
                    setShowAgentInfo(false)
                  }}
                >
                  <div className="flex items-center gap-3">
                    <Bot className="h-5 w-5 text-blue-500" />
                    <div>
                      <p className="font-medium">{agent.name || 'Agente IA'}</p>
                      <p className="text-sm text-gray-600">
                        {agent.current_conversations}/{agent.max_conversations} conversas
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Transferir
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setShowAgentInfo(false)}
              >
                Cancelar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

