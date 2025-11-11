'use client'

import { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Bot, 
  User, 
  Send, 
  Mic, 
  MicOff, 
  Paperclip, 
  Smile, 
  MoreHorizontal,
  Zap,
  Brain,
  MessageSquare,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Download,
  Settings,
  Lightbulb,
  Target,
  TrendingUp,
  Users,
  Home,
  DollarSign
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Mock data - em produção viria do banco de dados
const chatHistory = [
  {
    id: '1',
    type: 'user',
    message: 'Preciso de ajuda para qualificar um lead que chegou via WhatsApp',
    timestamp: '2024-01-20T14:30:00Z',
    attachments: []
  },
  {
    id: '2',
    type: 'assistant',
    message: 'Claro! Vou te ajudar a qualificar esse lead. Primeiro, me conte algumas informações sobre ele:',
    timestamp: '2024-01-20T14:30:15Z',
    attachments: [],
    suggestions: [
      'Qual o perfil do cliente?',
      'Qual o orçamento disponível?',
      'Qual a localização de interesse?',
      'Qual o prazo para compra?'
    ]
  },
  {
    id: '3',
    type: 'user',
    message: 'É um casal jovem, orçamento de R$ 500.000, interessado em apartamento de 2 quartos na Zona Sul',
    timestamp: '2024-01-20T14:31:00Z',
    attachments: []
  },
  {
    id: '4',
    type: 'assistant',
    message: 'Perfeito! Com base nessas informações, aqui está minha análise e recomendações:',
    timestamp: '2024-01-20T14:31:20Z',
    attachments: [],
    analysis: {
      score: 85,
      priority: 'high',
      recommendations: [
        'Lead de alto potencial - casal jovem com orçamento definido',
        'Focar em apartamentos 2 quartos na Zona Sul',
        'Apresentar opções entre R$ 450.000 - R$ 500.000',
        'Agendar visita presencial esta semana',
        'Enviar portfólio de imóveis similares'
      ],
      nextSteps: [
        'Ligar para agendar visita',
        'Enviar fotos dos imóveis',
        'Preparar apresentação personalizada'
      ]
    }
  }
]

const quickActions = [
  {
    id: 'qualify-lead',
    title: 'Qualificar Lead',
    description: 'Analise e qualifique um novo lead',
    icon: Target,
    color: 'bg-blue-500'
  },
  {
    id: 'analyze-property',
    title: 'Analisar Imóvel',
    description: 'Obtenha insights sobre uma propriedade',
    icon: Home,
    color: 'bg-green-500'
  },
  {
    id: 'market-analysis',
    title: 'Análise de Mercado',
    description: 'Dados sobre o mercado imobiliário',
    icon: TrendingUp,
    color: 'bg-purple-500'
  },
  {
    id: 'negotiation-tips',
    title: 'Dicas de Negociação',
    description: 'Estratégias para fechar deals',
    icon: DollarSign,
    color: 'bg-orange-500'
  },
  {
    id: 'customer-service',
    title: 'Atendimento',
    description: 'Suporte para clientes',
    icon: Users,
    color: 'bg-pink-500'
  },
  {
    id: 'report-generation',
    title: 'Gerar Relatório',
    description: 'Crie relatórios personalizados',
    icon: Download,
    color: 'bg-indigo-500'
  }
]

const aiPersonalities = [
  { id: 'professional', name: 'Profissional', description: 'Formal e técnico' },
  { id: 'friendly', name: 'Amigável', description: 'Casual e acolhedor' },
  { id: 'expert', name: 'Especialista', description: 'Técnico e detalhado' },
  { id: 'coach', name: 'Coach', description: 'Motivacional e orientador' }
]

export default function AIChatPage() {
  const [messages, setMessages] = useState(chatHistory)
  const [inputMessage, setInputMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [selectedPersonality, setSelectedPersonality] = useState('professional')
  const [showQuickActions, setShowQuickActions] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return

    const userMessage = {
      id: Date.now().toString(),
      type: 'user',
      message: inputMessage,
      timestamp: new Date().toISOString(),
      attachments: []
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsTyping(true)

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        message: 'Entendi sua pergunta! Vou analisar as informações e fornecer uma resposta personalizada para você.',
        timestamp: new Date().toISOString(),
        attachments: [],
        suggestions: [
          'Precisa de mais detalhes?',
          'Quer que eu analise algo específico?',
          'Posso ajudar com outra coisa?'
        ]
      }
      setMessages(prev => [...prev, aiResponse])
      setIsTyping(false)
    }, 2000)
  }

  const handleQuickAction = (actionId: string) => {
    const actionMessages = {
      'qualify-lead': 'Vou te ajudar a qualificar esse lead. Me conte sobre o perfil do cliente, orçamento e preferências.',
      'analyze-property': 'Perfeito! Vou analisar a propriedade. Envie os detalhes do imóvel que você gostaria de avaliar.',
      'market-analysis': 'Vou fazer uma análise completa do mercado. Qual região e tipo de imóvel você gostaria de analisar?',
      'negotiation-tips': 'Excelente! Vou te dar dicas personalizadas de negociação. Me conte sobre o contexto do deal.',
      'customer-service': 'Como posso ajudar com o atendimento? Descreva a situação do cliente.',
      'report-generation': 'Vou gerar um relatório personalizado. Que tipo de relatório você precisa?'
    }

    setInputMessage(actionMessages[actionId as keyof typeof actionMessages] || '')
  }

  const handleSuggestionClick = (suggestion: string) => {
    setInputMessage(suggestion)
  }

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
            <Bot className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Assistente IA</h1>
            <p className="text-sm text-gray-500">Sempre aqui para ajudar</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={selectedPersonality}
            onChange={(e) => setSelectedPersonality(e.target.value)}
            className="px-3 py-1 text-sm border border-gray-300 rounded-md"
          >
            {aiPersonalities.map(personality => (
              <option key={personality.id} value={personality.id}>
                {personality.name}
              </option>
            ))}
          </select>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.type === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                <div className={cn(
                  "flex space-x-3 max-w-3xl",
                  message.type === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'
                )}>
                  <div className={cn(
                    "h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0",
                    message.type === 'user' 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-gray-100 dark:bg-gray-800'
                  )}>
                    {message.type === 'user' ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </div>
                  
                  <div className={cn(
                    "rounded-lg p-4",
                    message.type === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-gray-100 dark:bg-gray-800'
                  )}>
                    <p className="text-sm">{message.message}</p>
                    
                    {message.analysis && (
                      <div className="mt-3 space-y-3">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-medium">Score de Qualificação:</span>
                          <Badge className={getPriorityColor(message.analysis.priority)}>
                            {message.analysis.score}/100
                          </Badge>
                        </div>
                        
                        <div>
                          <h4 className="text-xs font-medium mb-2">Recomendações:</h4>
                          <ul className="text-xs space-y-1">
                            {message.analysis.recommendations.map((rec, index) => (
                              <li key={index} className="flex items-start space-x-2">
                                <Lightbulb className="h-3 w-3 mt-0.5 flex-shrink-0" />
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div>
                          <h4 className="text-xs font-medium mb-2">Próximos Passos:</h4>
                          <ul className="text-xs space-y-1">
                            {message.analysis.nextSteps.map((step, index) => (
                              <li key={index} className="flex items-start space-x-2">
                                <Target className="h-3 w-3 mt-0.5 flex-shrink-0" />
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                    
                    {message.suggestions && (
                      <div className="mt-3">
                        <p className="text-xs font-medium mb-2">Sugestões:</p>
                        <div className="flex flex-wrap gap-2">
                          {message.suggestions.map((suggestion, index) => (
                            <Button
                              key={index}
                              variant="outline"
                              size="sm"
                              className="text-xs h-6"
                              onClick={() => handleSuggestionClick(suggestion)}
                            >
                              {suggestion}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs opacity-70">
                        {formatTime(message.timestamp)}
                      </span>
                      <div className="flex items-center space-x-1">
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                          <ThumbsUp className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                          <ThumbsDown className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex space-x-3">
                  <div className="h-8 w-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4">
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-end space-x-2">
              <div className="flex-1">
                <Input
                  placeholder="Digite sua mensagem..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="min-h-[40px]"
                />
              </div>
              <div className="flex space-x-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsRecording(!isRecording)}
                  className={isRecording ? 'bg-red-100 text-red-600' : ''}
                >
                  {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Button variant="outline" size="sm">
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm">
                  <Smile className="h-4 w-4" />
                </Button>
                <Button onClick={handleSendMessage} disabled={!inputMessage.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions Sidebar */}
        {showQuickActions && (
          <div className="w-80 border-l border-gray-200 dark:border-gray-700 p-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Ações Rápidas</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowQuickActions(false)}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="space-y-2">
                {quickActions.map((action) => (
                  <Button
                    key={action.id}
                    variant="outline"
                    className="w-full justify-start h-auto p-3"
                    onClick={() => handleQuickAction(action.id)}
                  >
                    <div className="flex items-start space-x-3">
                      <div className={cn("h-8 w-8 rounded-full flex items-center justify-center", action.color)}>
                        <action.icon className="h-4 w-4 text-white" />
                      </div>
                      <div className="text-left">
                        <div className="font-medium text-sm">{action.title}</div>
                        <div className="text-xs text-gray-500">{action.description}</div>
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
              
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <h4 className="font-medium text-sm mb-2">Recursos IA</h4>
                <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex items-center space-x-2">
                    <Brain className="h-3 w-3" />
                    <span>Análise de leads em tempo real</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-3 w-3" />
                    <span>Insights de mercado</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Target className="h-3 w-3" />
                    <span>Estratégias de negociação</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="h-3 w-3" />
                    <span>Atendimento personalizado</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

