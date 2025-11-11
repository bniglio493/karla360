'use client'

import { useState, useEffect, useRef } from 'react'
import { useSwipeable } from 'react-swipeable'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  MoreVertical, 
  Edit, 
  Trash2, 
  Star,
  Phone,
  Mail,
  MapPin,
  Calendar,
  DollarSign,
  Bell,
  Bot,
  UserPlus
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { LeadWithDetails } from '@/hooks/use-leads'

interface DraggableLeadCardProps {
  lead: LeadWithDetails
  onUpdateStatus: (leadId: string, newStatus: string) => void
  onUpdateScore: (leadId: string, score: number) => void
  onDelete: (leadId: string) => void
  onEdit: (lead: LeadWithDetails) => void
  openMenuId?: string | null
  onMenuToggle?: (leadId: string) => void
}

export function DraggableLeadCard({
  lead,
  onUpdateStatus,
  onUpdateScore,
  onDelete,
  onEdit,
  openMenuId,
  onMenuToggle
}: DraggableLeadCardProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [showActions, setShowActions] = useState(false)
  const [swipeOffset, setSwipeOffset] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  
  // Detectar se está em mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])
  
  // Swipe handlers para mobile
  const swipeHandlers = useSwipeable({
    onSwipedLeft: () => {
      if (isMobile && !isDragging) {
        // Swipe esquerda: mostrar ações de editar/deletar
        setSwipeOffset(-100)
        setTimeout(() => setSwipeOffset(0), 2000) // Reset após 2s
      }
    },
    onSwipedRight: () => {
      if (isMobile && !isDragging) {
        // Swipe direita: editar rapidamente
        onEdit(lead)
        setSwipeOffset(0)
      }
    },
    onSwiping: (eventData) => {
      if (isMobile && !isDragging) {
        // Atualizar offset durante swipe
        setSwipeOffset(eventData.deltaX)
      }
    },
    trackMouse: false,
    trackTouch: true,
    preventScrollOnSwipe: true
  })
  
  // Usar estado global se disponível, senão usar estado local
  const isMenuOpen = openMenuId !== undefined ? openMenuId === lead.id : showActions

  // Fechar menu quando clicar fora dele
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        if (onMenuToggle) {
          onMenuToggle('') // Fechar menu global
        } else {
          setShowActions(false)
        }
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (onMenuToggle) {
          onMenuToggle('') // Fechar menu global
        } else {
          setShowActions(false)
        }
      }
    }

    const handleScroll = () => {
      if (onMenuToggle) {
        onMenuToggle('') // Fechar menu global ao rolar
      } else {
        setShowActions(false)
      }
    }

    const handleResize = () => {
      if (onMenuToggle) {
        onMenuToggle('') // Fechar menu global ao redimensionar
      } else {
        setShowActions(false)
      }
    }

    if (isMenuOpen) {
      // Adicionar listeners imediatamente
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleEscape)
      document.addEventListener('scroll', handleScroll, true)
      window.addEventListener('resize', handleResize)

      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
        document.removeEventListener('keydown', handleEscape)
        document.removeEventListener('scroll', handleScroll, true)
        window.removeEventListener('resize', handleResize)
      }
    }
  }, [isMenuOpen, onMenuToggle])

  // Fechar menu automaticamente após 10 segundos de inatividade
  useEffect(() => {
    if (isMenuOpen) {
      const timeoutId = setTimeout(() => {
        if (onMenuToggle) {
          onMenuToggle('') // Fechar menu global
        } else {
          setShowActions(false)
        }
      }, 10000) // 10 segundos

      return () => {
        clearTimeout(timeoutId)
      }
    }
  }, [isMenuOpen, onMenuToggle])

  // Fechar menu quando o componente for desmontado
  useEffect(() => {
    return () => {
      setShowActions(false)
    }
  }, [])

  const handleEdit = () => {
    console.log('DraggableLeadCard handleEdit - leadId:', lead.id)
    onEdit(lead)
  }

  const handleDragStart = (e: React.DragEvent) => {
    console.log('DraggableLeadCard handleDragStart - leadId:', lead.id)
    setIsDragging(true)
    
    // Configurar dados de transferência
    e.dataTransfer.setData('text/plain', lead.id)
    e.dataTransfer.effectAllowed = 'move'
    
    // Adicionar dados adicionais para debug
    e.dataTransfer.setData('application/json', JSON.stringify({
      leadId: lead.id,
      leadName: lead.full_name || lead.contact?.name || 'Nome não informado',
      currentStatus: lead.status
    }))
    
    console.log('DraggableLeadCard handleDragStart - dataTransfer configurado com dados:', {
      leadId: lead.id,
      leadName: lead.full_name || lead.contact?.name || 'Nome não informado',
      currentStatus: lead.status
    })
  }

  const handleDragEnd = () => {
    console.log('DraggableLeadCard handleDragEnd - leadId:', lead.id)
    setIsDragging(false)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    e.dataTransfer.dropEffect = 'move'
    console.log('DraggableLeadCard handleDragOver - leadId:', lead.id)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    try {
      const leadId = e.dataTransfer.getData('text/plain')
      console.log('DraggableLeadCard handleDrop - leadId:', leadId, 'currentLeadId:', lead.id)
      
      if (leadId && leadId !== lead.id) {
        // Não fazer nada aqui - deixar o DropZone lidar com o drop
        console.log('Drop no card ignorado - deixando DropZone lidar')
      }
    } catch (error) {
      console.error('Erro no handleDrop do card:', error)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100'
    if (score >= 60) return 'text-yellow-600 bg-yellow-100'
    if (score >= 40) return 'text-orange-600 bg-orange-100'
    return 'text-red-600 bg-red-100'
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'new': return 'bg-blue-100 text-blue-800'
      case 'qualified': return 'bg-green-100 text-green-800'
      case 'negotiation': return 'bg-yellow-100 text-yellow-800'
      case 'won': return 'bg-purple-100 text-purple-800'
      case 'lost': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  // Função para calcular tempo de cadastro
  const getTimeSinceCreation = (createdAt: string) => {
    const now = new Date()
    const created = new Date(createdAt)
    const diffInMs = now.getTime() - created.getTime()
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60))
    const diffInDays = Math.floor(diffInHours / 24)
    
    if (diffInDays > 0) {
      return `${diffInDays} dia${diffInDays > 1 ? 's' : ''}`
    } else if (diffInHours > 0) {
      return `${diffInHours}h`
    } else {
      const diffInMinutes = Math.floor(diffInMs / (1000 * 60))
      return `${diffInMinutes}min`
    }
  }

  // Função para calcular tempo no estágio atual
  const getTimeInCurrentStage = (lead: LeadWithDetails) => {
    // Se tem histórico de ações da IA, usar a data da última mudança de estágio
    if (lead.ai_action_history && Array.isArray(lead.ai_action_history)) {
      const lastStageChange = lead.ai_action_history
        .filter((action: any) => action.action === 'moved' || action.action === 'status_changed')
        .sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0]
      
      if (lastStageChange) {
        return getTimeSinceCreation(lastStageChange.timestamp)
      }
    }
    
    // Caso contrário, usar a data de atualização
    return getTimeSinceCreation(lead.updated_at)
  }

  // Função para formatar data de cadastro
  const formatCreationDate = (createdAt: string) => {
    const date = new Date(createdAt)
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  // Função para verificar se tem follow-up
  const hasFollowUp = () => {
    if (!lead.follow_up_date) return false
    const followUpDate = new Date(lead.follow_up_date)
    const now = new Date()
    return followUpDate > now
  }

  // Função para determinar se é lead IA ou Manual
  const isAILead = () => {
    const source = lead.lead_source || lead.source || ''
    return source.toLowerCase().includes('ia') || 
           source.toLowerCase().includes('ai') ||
           source.toLowerCase().includes('chatbot') ||
           source.toLowerCase().includes('automático')
  }

  // Função para verificar se teve ação recente da IA
  const hasRecentAIAction = () => {
    return lead.last_ai_action && lead.last_ai_action_date
  }

  // Função para obter cor da tag de ação IA
  const getAIActionColor = () => {
    if (lead.last_ai_action === 'created') {
      return 'bg-green-100 text-green-800 border-green-200'
    } else if (lead.last_ai_action === 'status_changed') {
      return 'bg-blue-100 text-blue-800 border-blue-200'
    } else if (lead.last_ai_action === 'moved') {
      return 'bg-purple-100 text-purple-800 border-purple-200'
    }
    return 'bg-gray-100 text-gray-800 border-gray-200'
  }

  // Função para obter texto da ação IA
  const getAIActionText = () => {
    switch (lead.last_ai_action) {
      case 'created':
        return 'Criado pela IA'
      case 'status_changed':
        return 'Movido pela IA'
      case 'moved':
        return 'Transferido pela IA'
      default:
        return 'Ação da IA'
    }
  }

  // Função para formatar valores
  const formatValue = (value: number, currency: string = 'BRL') => {
    const currencySymbols: { [key: string]: string } = {
      'BRL': 'R$',
      'USD': '$',
      'EUR': '€',
      'GBP': '£'
    }
    
    const symbol = currencySymbols[currency] || 'R$'
    
    if (value >= 1000000) {
      return `${symbol} ${(value / 1000000).toFixed(1)}M`
    } else if (value >= 1000) {
      return `${symbol} ${(value / 1000).toFixed(0)}k`
    }
    return `${symbol} ${value.toLocaleString()}`
  }

  // Função para obter moeda do lead
  const getLeadCurrency = () => {
    return 'BRL'
  }

  return (
    <div
      {...(isMobile ? swipeHandlers : {})}
      draggable={!isMobile} // Desabilitar drag em mobile, usar swipe
      onDragStart={!isMobile ? handleDragStart : undefined}
      onDragEnd={!isMobile ? handleDragEnd : undefined}
      onDragOver={!isMobile ? handleDragOver : undefined}
      onDrop={!isMobile ? handleDrop : undefined}
      className={cn(
        'transition-all duration-200 relative',
        isDragging && 'dragging',
        'hover:shadow-md',
        isMobile && 'touch-pan-y'
      )}
      style={isMobile ? { transform: `translateX(${swipeOffset}px)` } : undefined}
    >
      {/* Ações de swipe (visíveis apenas em mobile quando swipado) */}
      {isMobile && swipeOffset < -50 && (
        <div className="absolute right-0 top-0 h-full flex items-center gap-2 pr-4 bg-red-100 dark:bg-red-900/20 rounded-r-md z-10">
          <Button
            variant="destructive"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(lead.id)
              setSwipeOffset(0)
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              onEdit(lead)
              setSwipeOffset(0)
            }}
          >
            <Edit className="h-4 w-4" />
          </Button>
        </div>
      )}
      
      <Card className="relative group" style={isMobile && swipeOffset !== 0 ? { zIndex: 5 } : undefined}>
        <CardContent className="p-3">
          {/* Header com nome e menu */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                {lead.full_name || lead.contact?.name || 'Nome não informado'}
              </h3>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <Badge 
                  variant="outline" 
                  className={`text-xs px-2 py-1 ${isAILead() ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}
                >
                  {isAILead() ? 'IA' : 'Manual'}
                </Badge>
                <Badge 
                  variant="outline" 
                  className="text-xs px-2 py-1 bg-gray-100 text-gray-700"
                >
                  {lead.status}
                </Badge>
                {/* Avatar do responsável */}
                {(lead.assigned_user || lead.assigned_agent) && (
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-800">
                    {lead.assigned_user?.avatar_url ? (
                      <img
                        src={lead.assigned_user.avatar_url}
                        alt={lead.assigned_user.full_name}
                        className="h-4 w-4 rounded-full"
                      />
                    ) : (
                      <div className="h-4 w-4 rounded-full bg-primary flex items-center justify-center">
                        <span className="text-primary-foreground text-[10px] font-medium">
                          {lead.assigned_user?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase() || 
                           lead.assigned_agent?.substring(0, 2).toUpperCase() || 'U'}
                        </span>
                      </div>
                    )}
                    <span className="text-xs text-gray-600 dark:text-gray-400 font-medium truncate max-w-[80px]">
                      {lead.assigned_user?.full_name?.split(' ')[0] || 
                       (lead.assigned_agent ? 'Atribuído' : 'Responsável')}
                    </span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Menu de ações - sempre visível */}
            <div className="relative flex-shrink-0" ref={menuRef}>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (onMenuToggle) {
                    onMenuToggle(isMenuOpen ? '' : lead.id)
                  } else {
                    setShowActions(!showActions)
                  }
                }}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
              
              {/* Menu dropdown */}
              {isMenuOpen && (
                <div className="absolute right-0 top-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-10 min-w-32">
                  <div className="py-1">
                    <button
                      className="flex items-center w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        if (onMenuToggle) {
                          onMenuToggle('')
                        } else {
                          setShowActions(false)
                        }
                        onEdit(lead)
                      }}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Editar
                    </button>
                    <button
                      className="flex items-center w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      onClick={() => {
                        const newScore = prompt('Novo score (0-100):', String(lead.lead_score || 0))
                        if (newScore && !isNaN(Number(newScore))) {
                          onUpdateScore(lead.id, Number(newScore))
                        }
                      }}
                    >
                      <Star className="h-4 w-4 mr-2" />
                      Score
                    </button>
                    <button
                      className="flex items-center w-full px-3 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        if (onMenuToggle) {
                          onMenuToggle('')
                        } else {
                          setShowActions(false)
                        }
                        onDelete(lead.id)
                      }}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Excluir
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Informações organizadas */}
          <div className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
            <div className="flex items-center justify-between">
              <span className="font-medium">Fonte:</span>
              <span>{lead.lead_source || lead.source || 'N/A'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium">Tratado por:</span>
              <span>{isAILead() ? 'IA' : 'Manual'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium">Cadastro:</span>
              <span>{formatCreationDate(lead.created_at)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium">Estágio:</span>
              <span>{getTimeInCurrentStage(lead)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium">Score:</span>
              <span className="font-semibold text-green-600">{lead.lead_score || 0}</span>
            </div>
          </div>

          {/* Follow-up */}
          {hasFollowUp() && (
            <div className="mt-3 p-2 bg-orange-50 dark:bg-orange-900/20 rounded">
              <div className="flex items-center gap-2 text-orange-600">
                <Bell className="h-3 w-3" />
                <span className="text-xs font-medium">Follow-up</span>
              </div>
            </div>
          )}

          {/* Informações de contato */}
          <div className="mt-3 space-y-1">
            {lead.phone_whatsapp && (
              <div className="flex items-center text-xs text-gray-600">
                <Phone className="h-3 w-3 mr-2" />
                <span className="truncate">{lead.phone_whatsapp}</span>
              </div>
            )}
            
            {lead.search_objective && (
              <div className="flex items-center text-xs text-gray-600">
                <MapPin className="h-3 w-3 mr-2" />
                <span className="truncate">{lead.search_objective}</span>
              </div>
            )}
            
            {lead.property_type && (
              <div className="flex items-center text-xs text-gray-600">
                <DollarSign className="h-3 w-3 mr-2" />
                <span className="truncate">{lead.property_type}</span>
              </div>
            )}
          </div>

          {/* Faixa de preço */}
          {(lead.min_price || lead.max_price) && (
            <div className="mt-3 p-2 bg-green-50 dark:bg-green-900/20 rounded">
              <div className="text-xs text-green-700 dark:text-green-300 font-semibold text-center">
                {formatValue(lead.min_price || 0, getLeadCurrency())} - {formatValue(lead.max_price || 0, getLeadCurrency())}
              </div>
            </div>
          )}

          {/* Data/hora */}
          <div className="mt-3 p-2 bg-orange-50 dark:bg-orange-900/20 rounded">
            <div className="flex items-center gap-2 text-orange-600">
              <Calendar className="h-3 w-3" />
              <span className="text-xs">
                {new Date(lead.created_at).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
