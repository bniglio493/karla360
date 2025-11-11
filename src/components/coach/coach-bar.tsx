'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Lightbulb, 
  Target, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  X,
  ArrowRight,
  Star,
  TrendingUp,
  MessageSquare,
  Phone,
  Calendar,
  FileText
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Mock data - em produção viria da IA
const coachRecommendations = [
  {
    id: '1',
    type: 'TASK',
    priority: 'HIGH',
    title: 'Ligar para João Silva',
    description: 'Lead qualificado há 2 horas. Score 85. Interessado em apartamento de 3 quartos.',
    dueDate: 'Hoje, 16:00',
    contact: 'João Silva',
    estimatedImpact: 8,
    confidence: 0.9,
    icon: Phone,
    color: 'bg-red-500',
  },
  {
    id: '2',
    type: 'FOLLOW_UP',
    priority: 'MEDIUM',
    title: 'Enviar proposta para Maria Santos',
    description: 'Cliente em negociação avançada. Proposta de R$ 450k aguardando resposta.',
    dueDate: 'Amanhã, 10:00',
    contact: 'Maria Santos',
    estimatedImpact: 7,
    confidence: 0.8,
    icon: FileText,
    color: 'bg-yellow-500',
  },
  {
    id: '3',
    type: 'MEETING',
    priority: 'URGENT',
    title: 'Agendar visita com Carlos Costa',
    description: 'Cliente VIP. Interessado em casa de 4 quartos. Orçamento R$ 680k.',
    dueDate: 'Hoje, 14:00',
    contact: 'Carlos Costa',
    estimatedImpact: 9,
    confidence: 0.95,
    icon: Calendar,
    color: 'bg-purple-500',
  },
  {
    id: '4',
    type: 'MESSAGE',
    priority: 'LOW',
    title: 'Responder mensagem no WhatsApp',
    description: 'Ana Oliveira perguntou sobre financiamento. Resposta automática não foi suficiente.',
    dueDate: 'Em 30 min',
    contact: 'Ana Oliveira',
    estimatedImpact: 5,
    confidence: 0.7,
    icon: MessageSquare,
    color: 'bg-blue-500',
  },
]

const alerts = [
  {
    id: '1',
    type: 'warning',
    message: '3 leads sem resposta há mais de 4 horas',
    icon: AlertTriangle,
    color: 'text-yellow-500',
  },
  {
    id: '2',
    type: 'info',
    message: 'Meta semanal: 75% concluída',
    icon: Target,
    color: 'text-blue-500',
  },
  {
    id: '3',
    type: 'success',
    message: 'Deal fechado! R$ 580k em vendas hoje',
    icon: CheckCircle,
    color: 'text-green-500',
  },
]

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'URGENT':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    case 'HIGH':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
    case 'MEDIUM':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
    case 'LOW':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
  }
}

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'TASK':
      return Target
    case 'FOLLOW_UP':
      return Clock
    case 'MEETING':
      return Calendar
    case 'MESSAGE':
      return MessageSquare
    default:
      return Target
  }
}

export function CoachBar() {
  const [isExpanded, setIsExpanded] = useState(false)
  const [currentRecommendation, setCurrentRecommendation] = useState(0)
  const [dismissedRecommendations, setDismissedRecommendations] = useState<string[]>([])

  const activeRecommendations = coachRecommendations.filter(
    rec => !dismissedRecommendations.includes(rec.id)
  )

  const currentRec = activeRecommendations[currentRecommendation]

  useEffect(() => {
    if (activeRecommendations.length > 0 && currentRecommendation >= activeRecommendations.length) {
      setCurrentRecommendation(0)
    }
  }, [activeRecommendations.length, currentRecommendation])

  const handleDismiss = (id: string) => {
    setDismissedRecommendations(prev => [...prev, id])
    if (currentRecommendation >= activeRecommendations.length - 1) {
      setCurrentRecommendation(0)
    }
  }

  const handleNext = () => {
    setCurrentRecommendation(prev => 
      prev >= activeRecommendations.length - 1 ? 0 : prev + 1
    )
  }

  const handleComplete = (id: string) => {
    // Em produção, aqui seria feita a chamada para marcar a tarefa como concluída
    handleDismiss(id)
  }

  if (activeRecommendations.length === 0) {
    return (
      <div className="coach-bar">
        <Card className="border-green-200 dark:border-green-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-center space-x-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              <span className="font-medium">Parabéns! Todas as tarefas estão em dia.</span>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="coach-bar">
      <Card className="border-primary/20 dark:border-primary/30">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3 flex-1">
              <div className="p-2 rounded-full bg-primary/10">
                <Lightbulb className="h-5 w-5 text-primary" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Coach IA
                  </h3>
                  <Badge variant="secondary" className="text-xs">
                    {activeRecommendations.length} recomendações
                  </Badge>
                </div>

                {currentRec && (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant="secondary" 
                        className={cn("text-xs", getPriorityColor(currentRec.priority))}
                      >
                        {currentRec.priority}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {currentRec.dueDate}
                      </span>
                    </div>
                    
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                      {currentRec.title}
                    </h4>
                    
                    <p className="text-xs text-gray-600 dark:text-gray-300">
                      {currentRec.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>Impacto: {currentRec.estimatedImpact}/10</span>
                        <span>Confiança: {Math.round(currentRec.confidence * 100)}%</span>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleComplete(currentRec.id)}
                          className="h-7 px-2 text-xs"
                        >
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Concluir
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDismiss(currentRec.id)}
                          className="h-7 px-2 text-xs"
                        >
                          <X className="h-3 w-3 mr-1" />
                          Dispensar
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2 ml-4">
              {activeRecommendations.length > 1 && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleNext}
                  className="h-8 w-8 p-0"
                >
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
              
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsExpanded(!isExpanded)}
                className="h-8 w-8 p-0"
              >
                {isExpanded ? '−' : '+'}
              </Button>
            </div>
          </div>

          {/* Expanded View */}
          {isExpanded && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                  Todas as Recomendações
                </h4>
                
                <div className="space-y-2">
                  {activeRecommendations.map((rec, index) => (
                    <div
                      key={rec.id}
                      className={cn(
                        "p-3 rounded-lg border cursor-pointer transition-colors",
                        index === currentRecommendation
                          ? "border-primary bg-primary/5"
                          : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                      )}
                      onClick={() => setCurrentRecommendation(index)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <rec.icon className="h-4 w-4 text-gray-500" />
                          <span className="text-sm font-medium">{rec.title}</span>
                          <Badge 
                            variant="secondary" 
                            className={cn("text-xs", getPriorityColor(rec.priority))}
                          >
                            {rec.priority}
                          </Badge>
                        </div>
                        <span className="text-xs text-gray-500">{rec.dueDate}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Alerts */}
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                    Alertas
                  </h4>
                  <div className="space-y-2">
                    {alerts.map((alert) => (
                      <div key={alert.id} className="flex items-center space-x-2 text-sm">
                        <alert.icon className={cn("h-4 w-4", alert.color)} />
                        <span className="text-gray-600 dark:text-gray-300">
                          {alert.message}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

