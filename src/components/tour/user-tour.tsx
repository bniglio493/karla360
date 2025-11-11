'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Play, 
  Pause, 
  SkipForward,
  Target,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  CheckCircle,
  Star,
  Zap
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface TourStep {
  id: string
  title: string
  description: string
  target: string
  position: 'top' | 'bottom' | 'left' | 'right' | 'center'
  action?: 'click' | 'hover' | 'focus'
  highlight?: boolean
  skipable?: boolean
  required?: boolean
  tips?: string[]
  nextStep?: string
  prevStep?: string
}

interface UserTourProps {
  isOpen: boolean
  onClose: () => void
  onComplete: () => void
  steps: TourStep[]
  className?: string
}

const defaultSteps: TourStep[] = [
  {
    id: 'welcome',
    title: 'Bem-vindo ao Karla360! 🎉',
    description: 'Vamos fazer um tour rápido para você conhecer as principais funcionalidades da plataforma.',
    target: 'body',
    position: 'center',
    highlight: false,
    skipable: true,
    tips: [
      'Este tour é opcional e pode ser pausado a qualquer momento',
      'Use as setas para navegar entre as etapas',
      'Clique em "Pular Tour" se preferir explorar sozinho'
    ]
  },
  {
    id: 'dashboard',
    title: 'Dashboard Principal',
    description: 'Aqui você tem uma visão geral de todas as suas métricas e atividades importantes.',
    target: '[data-tour="dashboard"]',
    position: 'bottom',
    action: 'hover',
    highlight: true,
    tips: [
      'Métricas em tempo real de leads e vendas',
      'Ações rápidas para tarefas comuns',
      'Coach IA com recomendações personalizadas'
    ]
  },
  {
    id: 'inbox',
    title: 'Inbox Omnichannel',
    description: 'Centralize todas as suas mensagens do WhatsApp, Instagram e Email em um só lugar.',
    target: '[data-tour="inbox"]',
    position: 'right',
    action: 'click',
    highlight: true,
    tips: [
      'Respostas automáticas com IA',
      'Threads organizadas por contato',
      'Status de leitura e priorização'
    ]
  },
  {
    id: 'crm',
    title: 'CRM Completo',
    description: 'Gerencie seus leads e clientes com pipeline visual e automações inteligentes.',
    target: '[data-tour="crm"]',
    position: 'right',
    action: 'click',
    highlight: true,
    tips: [
      'Pipeline Kanban para visualizar progresso',
      'Qualificação automática de leads',
      'Histórico completo de interações'
    ]
  },
  {
    id: 'properties',
    title: 'Gestão de Propriedades',
    description: 'Organize seu portfólio de imóveis com fotos, documentos e informações detalhadas.',
    target: '[data-tour="properties"]',
    position: 'right',
    action: 'click',
    highlight: true,
    tips: [
      'Catálogo completo de imóveis',
      'Filtros avançados por tipo e preço',
      'Integração com leads e vendas'
    ]
  },
  {
    id: 'analytics',
    title: 'Analytics Avançado',
    description: 'Acompanhe sua performance com dashboards detalhados e relatórios personalizados.',
    target: '[data-tour="analytics"]',
    position: 'right',
    action: 'click',
    highlight: true,
    tips: [
      'Métricas de conversão e funil',
      'Análise de fontes de leads',
      'Relatórios exportáveis'
    ]
  },
  {
    id: 'complete',
    title: 'Tour Concluído! 🚀',
    description: 'Parabéns! Você conheceu as principais funcionalidades. Agora está pronto para usar o Karla360.',
    target: 'body',
    position: 'center',
    highlight: false,
    skipable: false,
    tips: [
      'Explore cada seção para descobrir mais funcionalidades',
      'Use o assistente IA sempre que precisar de ajuda',
      'Configure suas preferências nas configurações'
    ]
  }
]

export function UserTour({ 
  isOpen, 
  onClose, 
  onComplete, 
  steps = defaultSteps,
  className 
}: UserTourProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set())
  const [skippedSteps, setSkippedSteps] = useState<Set<string>>(new Set())
  const [isPaused, setIsPaused] = useState(false)
  
  const tourRef = useRef<HTMLDivElement>(null)
  const targetRef = useRef<HTMLElement | null>(null)

  const currentStep = steps[currentStepIndex]
  const progress = ((currentStepIndex + 1) / steps.length) * 100

  useEffect(() => {
    if (isOpen && currentStep) {
      const targetElement = document.querySelector(currentStep.target) as HTMLElement
      targetRef.current = targetElement
      
      if (targetElement && currentStep.highlight) {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
  }, [isOpen, currentStep])

  useEffect(() => {
    if (isPlaying && !isPaused) {
      const timer = setTimeout(() => {
        if (currentStepIndex < steps.length - 1) {
          nextStep()
        } else {
          setIsPlaying(false)
          completeTour()
        }
      }, 5000) // Auto-advance every 5 seconds

      return () => clearTimeout(timer)
    }
  }, [isPlaying, isPaused, currentStepIndex, steps.length])

  const nextStep = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1)
    } else {
      completeTour()
    }
  }

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1)
    }
  }

  const skipStep = () => {
    if (currentStep.skipable) {
      setSkippedSteps(prev => new Set([...prev, currentStep.id]))
      nextStep()
    }
  }

  const completeTour = () => {
    setIsPlaying(false)
    setCompletedSteps(prev => new Set([...prev, currentStep.id]))
    onComplete()
  }

  const startTour = () => {
    setIsPlaying(true)
    setIsPaused(false)
  }

  const pauseTour = () => {
    setIsPaused(!isPaused)
  }

  const resetTour = () => {
    setCurrentStepIndex(0)
    setCompletedSteps(new Set())
    setSkippedSteps(new Set())
    setIsPlaying(false)
    setIsPaused(false)
  }

  if (!isOpen || !currentStep) return null

  const getPositionClasses = (position: string) => {
    switch (position) {
      case 'top':
        return 'bottom-full left-1/2 transform -translate-x-1/2 mb-4'
      case 'bottom':
        return 'top-full left-1/2 transform -translate-x-1/2 mt-4'
      case 'left':
        return 'right-full top-1/2 transform -translate-y-1/2 mr-4'
      case 'right':
        return 'left-full top-1/2 transform -translate-y-1/2 ml-4'
      case 'center':
        return 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2'
      default:
        return 'top-full left-1/2 transform -translate-x-1/2 mt-4'
    }
  }

  const getArrowClasses = (position: string) => {
    switch (position) {
      case 'top':
        return 'top-full left-1/2 transform -translate-x-1/2 border-t-white dark:border-t-gray-900'
      case 'bottom':
        return 'bottom-full left-1/2 transform -translate-x-1/2 border-b-white dark:border-b-gray-900'
      case 'left':
        return 'left-full top-1/2 transform -translate-y-1/2 border-l-white dark:border-l-gray-900'
      case 'right':
        return 'right-full top-1/2 transform -translate-y-1/2 border-r-white dark:border-r-gray-900'
      default:
        return 'top-full left-1/2 transform -translate-x-1/2 border-t-white dark:border-t-gray-900'
    }
  }

  return (
    <div className={cn("fixed inset-0 z-50", className)}>
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      
      {/* Highlight overlay */}
      {currentStep.highlight && targetRef.current && (
        <div
          className="absolute border-2 border-primary rounded-lg shadow-lg"
          style={{
            top: targetRef.current.offsetTop - 8,
            left: targetRef.current.offsetLeft - 8,
            width: targetRef.current.offsetWidth + 16,
            height: targetRef.current.offsetHeight + 16,
          }}
        />
      )}

      {/* Tour Card */}
      <div
        ref={tourRef}
        className={cn(
          "absolute z-10 w-96 max-w-sm",
          getPositionClasses(currentStep.position)
        )}
      >
        <Card className="relative shadow-2xl">
          {/* Arrow */}
          <div
            className={cn(
              "absolute w-0 h-0 border-8 border-transparent",
              getArrowClasses(currentStep.position)
            )}
          />

          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Badge variant="secondary" className="text-xs">
                  {currentStepIndex + 1} de {steps.length}
                </Badge>
                {currentStep.required && (
                  <Badge variant="destructive" className="text-xs">
                    Obrigatório
                  </Badge>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-6 w-6 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <CardTitle className="text-lg">{currentStep.title}</CardTitle>
            <CardDescription>{currentStep.description}</CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Tips */}
            {currentStep.tips && currentStep.tips.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">💡 Dicas:</h4>
                <ul className="text-xs space-y-1">
                  {currentStep.tips.map((tip, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <Star className="h-3 w-3 text-yellow-500 mt-0.5 flex-shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Progresso</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {!isPlaying ? (
                  <Button size="sm" onClick={startTour}>
                    <Play className="h-4 w-4 mr-2" />
                    Iniciar
                  </Button>
                ) : (
                  <Button size="sm" onClick={pauseTour}>
                    {isPaused ? (
                      <Play className="h-4 w-4 mr-2" />
                    ) : (
                      <Pause className="h-4 w-4 mr-2" />
                    )}
                    {isPaused ? 'Continuar' : 'Pausar'}
                  </Button>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetTour}
                >
                  Reiniciar
                </Button>
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={prevStep}
                  disabled={currentStepIndex === 0}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                {currentStep.skipable && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={skipStep}
                  >
                    Pular
                  </Button>
                )}

                <Button
                  size="sm"
                  onClick={currentStepIndex === steps.length - 1 ? completeTour : nextStep}
                >
                  {currentStepIndex === steps.length - 1 ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Concluir
                    </>
                  ) : (
                    <>
                      Próximo
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

