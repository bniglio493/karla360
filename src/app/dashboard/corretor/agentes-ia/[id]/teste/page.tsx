'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft,
  Bot, 
  Send,
  Loader2,
  MessageSquare,
  User,
  Bot as BotIcon
} from 'lucide-react'
import { AIAgent } from '@/types/ai-agent'

interface Message {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
}

export default function AgentTestPage() {
  const params = useParams()
  const router = useRouter()
  const [agent, setAgent] = useState<AIAgent | null>(null)
  const [loading, setLoading] = useState(true)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [sending, setSending] = useState(false)
  const supabase = createClient()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (params.id) {
      fetchAgent(params.id as string)
    }
  }, [params.id])

  // Auto-scroll para a última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const fetchAgent = async (agentId: string) => {
    try {
      if (!supabase) return

      // For now, fetch agent without user filter for testing
      const { data, error } = await supabase
        .from('ai_agents')
        .select('*')
        .eq('id', agentId)
        .eq('is_active', true)
        .single()

      if (error) {
        console.error('Error fetching agent:', error)
        return
      }

      setAgent(data)
      
      // Adicionar mensagem de boas-vindas do agente
      if (data.opening_message) {
        setMessages([{
          id: '1',
          content: data.opening_message,
          role: 'assistant',
          timestamp: new Date()
        }])
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !agent) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage,
      role: 'user',
      timestamp: new Date()
    }

    const currentMessage = inputMessage
    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setSending(true)

    try {
      // Chamar API real do agente
      const response = await fetch(`/api/ai-agents/${agent.id}/test-chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: currentMessage,
          conversationHistory: messages.map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erro ao processar mensagem')
      }

      const data = await response.json()
      
      const agentResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: data.response,
        role: 'assistant',
        timestamp: new Date()
      }

      setMessages(prev => [...prev, agentResponse])
    } catch (error: any) {
      console.error('Error sending message:', error)
      
      // Mostrar erro para o usuário
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: `❌ Erro: ${error.message}. Por favor, verifique se há um LLM provider configurado.`,
        role: 'assistant',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setSending(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <span>Carregando agente...</span>
        </div>
      </div>
    )
  }

  if (!agent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Bot className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
            Agente não encontrado
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            O agente que você está procurando não existe ou foi removido.
          </p>
          <div className="mt-6">
            <Button onClick={() => router.push('/dashboard/corretor/agentes-ia')}>
              Voltar para Agentes
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto p-6 max-w-4xl">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push(`/dashboard/corretor/agentes-ia/${agent.id}`)}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Voltar</span>
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Teste do Agente: {agent.name}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Teste como seu agente responde às mensagens dos clientes
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Agent Info */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BotIcon className="h-5 w-5" />
                  <span>Informações do Agente</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">{agent.name}</h3>
                  <p className="text-sm text-gray-500">{agent.role}</p>
                </div>
                
                <div>
                  <Badge variant="outline" className="mb-2">
                    {agent.purpose}
                  </Badge>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {agent.purpose === 'VENDAS' && 'Focado em vendas e conversão'}
                    {agent.purpose === 'SUPORTE' && 'Especializado em atendimento ao cliente'}
                    {agent.purpose === 'USO_PESSOAL' && 'Para uso pessoal e privado'}
                  </p>
                </div>

                {agent.product_name && (
                  <div>
                    <h4 className="font-medium text-sm text-gray-900 dark:text-white">Produto:</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{agent.product_name}</p>
                  </div>
                )}

                <div>
                  <h4 className="font-medium text-sm text-gray-900 dark:text-white">Estilo:</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                    {agent.communication_style?.toLowerCase()}
                  </p>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-medium text-sm text-gray-900 dark:text-white mb-2">Configurações Ativas:</h4>
                  <div className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${agent.use_emojis ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                      <span>Emojis: {agent.use_emojis ? 'Ativado' : 'Desativado'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${agent.sign_responses ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                      <span>Assinatura: {agent.sign_responses ? 'Ativada' : 'Desativada'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${agent.restrict_topics ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                      <span>Temas restritos: {agent.restrict_topics ? 'Sim' : 'Não'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${agent.split_responses ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                      <span>Dividir respostas: {agent.split_responses ? 'Sim' : 'Não'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${agent.allow_reminders ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                      <span>Lembretes: {agent.allow_reminders ? 'Ativados' : 'Desativados'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${agent.smart_training_search ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                      <span>Busca inteligente: {agent.smart_training_search ? 'Ativada' : 'Desativada'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${agent.transfer_to_human ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                      <span>Transferir para humano: {agent.transfer_to_human ? 'Ativado' : 'Desativado'}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chat Interface */}
          <div className="lg:col-span-2">
            <Card className="flex flex-col" style={{ height: 'calc(100vh - 250px)', maxHeight: '700px', minHeight: '500px' }}>
              <CardHeader className="pb-3 flex-shrink-0">
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="h-5 w-5" />
                  <span>Conversa de Teste</span>
                </CardTitle>
                <CardDescription>
                  Digite uma mensagem para testar como o agente responde
                </CardDescription>
              </CardHeader>
              
              <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg px-4 py-2 ${
                          message.role === 'user'
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                        }`}
                      >
                        <div className="flex items-start space-x-2">
                          {message.role === 'assistant' && (
                            <BotIcon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          )}
                          {message.role === 'user' && (
                            <User className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          )}
                          <div>
                            <p className="text-sm">{message.content}</p>
                            <p className="text-xs opacity-70 mt-1">
                              {message.timestamp.toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {sending && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-2">
                        <div className="flex items-center space-x-2">
                          <BotIcon className="h-4 w-4" />
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {agent.name} está digitando...
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Elemento para scroll automático */}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="border-t p-4 flex-shrink-0 bg-white dark:bg-gray-950">
                  <div className="flex space-x-2">
                    <Input
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Digite sua mensagem..."
                      disabled={sending}
                      className="flex-1"
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!inputMessage.trim() || sending}
                      className="px-6"
                    >
                      {sending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
