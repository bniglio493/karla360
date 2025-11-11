'use client'

import { useState, useEffect, useRef } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  MoreVertical,
  Phone,
  Mail,
  MessageSquare,
  Calendar,
  Star,
  Target,
  TrendingUp,
  Clock,
  AlertCircle,
  Edit,
  Trash2,
  Move,
  UserPlus,
  Bot,
  Bell
} from 'lucide-react'
import { AIActionHistory } from './ai-action-history'
import { cn } from '@/lib/utils'
import { LeadWithDetails } from '@/hooks/use-leads'

interface LeadCardProps {
  lead: LeadWithDetails
  onUpdateStatus: (leadId: string, newStatus: string) => void
  onUpdateScore: (leadId: string, score: number) => void
  onDelete: (leadId: string) => void
  onEdit: (lead: LeadWithDetails) => void
  onAssign?: (leadId: string, agentId: string | null) => void
  openMenuId?: string | null
  onMenuToggle?: (leadId: string) => void
}

export function LeadCard({ 
  lead, 
  onUpdateStatus, 
  onUpdateScore, 
  onDelete, 
  onEdit,
  onAssign,
  openMenuId,
  onMenuToggle
}: LeadCardProps) {
  const [showActions, setShowActions] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  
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

  // Função para obter cor da tag baseada no tipo de lead
  const getLeadTypeColor = () => {
    if (isAILead()) {
      return 'bg-purple-100 text-purple-800 border-purple-200'
    }
    return 'bg-blue-100 text-blue-800 border-blue-200'
  }

  // Função para obter ícone da tag
  const getLeadTypeIcon = () => {
    if (isAILead()) {
      return <Bot className="h-3 w-3" />
    }
    return <UserPlus className="h-3 w-3" />
  }

  // Função para verificar se teve ação recente da IA
  const hasRecentAIAction = () => {
    // Sempre mostrar se tem last_ai_action, independente da data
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

  const getIntentIcon = (intent: string) => {
    switch (intent) {
      case 'BUY':
        return <Target className="h-4 w-4 text-green-500" />
      case 'RENT':
        return <Clock className="h-4 w-4 text-blue-500" />
      case 'INVEST':
        return <TrendingUp className="h-4 w-4 text-purple-500" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />
    }
  }

  const getIntentColor = (intent: string) => {
    switch (intent) {
      case 'BUY':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'RENT':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'INVEST':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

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

  // Função para obter moeda do lead (baseado na organização ou padrão)
  const getLeadCurrency = () => {
    // Por enquanto, usar BRL como padrão
    // TODO: Implementar busca da moeda da organização
    return 'BRL'
  }

  const formatLastContact = (date: string) => {
    const now = new Date()
    const contactDate = new Date(date)
    const diffInHours = (now.getTime() - contactDate.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 1) {
      return 'agora'
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h atrás`
    } else {
      const diffInDays = Math.floor(diffInHours / 24)
      return `${diffInDays} dia${diffInDays > 1 ? 's' : ''} atrás`
    }
  }

  const handleScoreChange = (newScore: number) => {
    onUpdateScore(lead.id, newScore)
  }

  const handleStatusChange = (newStatus: string) => {
    onUpdateStatus(lead.id, newStatus)
  }

  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    // Fechar menu imediatamente
    if (onMenuToggle) {
      onMenuToggle('') // Fechar menu global
    } else {
      setShowActions(false)
    }
    // Executar ação após um pequeno delay para garantir que o estado seja atualizado
    requestAnimationFrame(() => {
      onEdit(lead)
    })
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    // Fechar menu imediatamente
    if (onMenuToggle) {
      onMenuToggle('') // Fechar menu global
    } else {
      setShowActions(false)
    }
    // Executar ação após um pequeno delay para garantir que o estado seja atualizado
    requestAnimationFrame(() => {
      onDelete(lead.id)
    })
  }

  return (
    <Card className="p-3 lg:p-4 hover:shadow-md transition-shadow cursor-pointer">
      <div className="space-y-2 lg:space-y-3">
        {/* Lead Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2 lg:space-x-3 min-w-0 flex-1">
            <div className="h-7 w-7 lg:h-8 lg:w-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <span className="text-primary-foreground text-xs lg:text-sm font-medium">
                {lead.contact.name?.split(' ').map(n => n[0]).join('') || '??'}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {lead.contact.name || 'Sem nome'}
                </h4>
                <Badge 
                  variant="outline" 
                  className={`text-xs ${getLeadTypeColor()}`}
                >
                  <div className="flex items-center gap-1">
                    {getLeadTypeIcon()}
                    {isAILead() ? 'IA' : 'Manual'}
                  </div>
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
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <span className="font-medium">{lead.lead_source || lead.source || 'N/A'}</span>
                <span>•</span>
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                  Cad: {formatCreationDate(lead.created_at)}
                </span>
                <span>•</span>
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                  Estágio: {getTimeInCurrentStage(lead)}
                </span>
                {hasFollowUp() && (
                  <>
                    <span>•</span>
                    <div className="flex items-center gap-1 text-orange-600 bg-orange-100 px-2 py-1 rounded-full">
                      <Bell className="h-3 w-3" />
                      <span className="text-xs font-medium">Follow-up</span>
                    </div>
                  </>
                )}
                {hasRecentAIAction() && (
                  <>
                    <span>•</span>
                    <div className="flex items-center gap-1 text-purple-600 bg-purple-100 px-2 py-1 rounded-full">
                      <Bot className="h-3 w-3" />
                      <span className="text-xs font-medium">IA</span>
                    </div>
                  </>
                )}
              </div>
              
              {/* Tags de ação da IA */}
              {hasRecentAIAction() && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge 
                    variant="outline" 
                    className={`text-sm px-3 py-1 ${getAIActionColor()}`}
                  >
                    <div className="flex items-center gap-2">
                      <Bot className="h-4 w-4" />
                      <span className="font-medium">{getAIActionText()}</span>
                    </div>
                  </Badge>
                  {lead.ai_action_count && lead.ai_action_count > 1 && (
                    <Badge 
                      variant="outline" 
                      className="text-sm px-3 py-1 bg-purple-100 text-purple-800 border-purple-200"
                    >
                      <div className="flex items-center gap-2">
                        <Bot className="h-4 w-4" />
                        <span className="font-medium">{lead.ai_action_count} ações</span>
                      </div>
                    </Badge>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="relative flex-shrink-0" ref={menuRef}>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                if (onMenuToggle) {
                  onMenuToggle(isMenuOpen ? '' : lead.id)
                } else {
                  setShowActions(!showActions)
                }
              }}
              className="h-8 w-8 p-0"
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
            
            {isMenuOpen && (
              <div data-menu-container className="absolute right-0 top-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-10 min-w-32">
                <div className="py-1">
                  <button
                    className="flex items-center w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={handleEdit}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Editar
                  </button>
                  {onAssign && (
                    <>
                      <button
                        className="flex items-center w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                        onClick={() => {
                          if (onAssign) {
                            // Atribuir ao usuário atual (temporário - depois criar modal de seleção)
                            const currentUserId = prompt('Digite o ID do corretor (ou deixe vazio para remover atribuição):')
                            onAssign(lead.id, currentUserId || null)
                          }
                        }}
                      >
                        <UserPlus className="h-4 w-4 mr-2" />
                        {lead.assigned_user ? 'Reatribuir' : 'Atribuir'}
                      </button>
                      {lead.assigned_user && (
                        <button
                          className="flex items-center w-full px-3 py-2 text-sm text-orange-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                          onClick={() => {
                            if (onAssign) {
                              onAssign(lead.id, null)
                            }
                          }}
                        >
                          <UserPlus className="h-4 w-4 mr-2" />
                          Remover atribuição
                        </button>
                      )}
                    </>
                  )}
                  <button
                    className="flex items-center w-full px-3 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={handleDelete}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Excluir
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Lead Info */}
        <div className="space-y-3 bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">Score</span>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                min="0"
                max="100"
                value={lead.score}
                onChange={(e) => handleScoreChange(parseInt(e.target.value) || 0)}
                className="w-12 h-8 text-sm text-center border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
              />
              <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                <span className={cn("text-green-700 dark:text-green-300 font-bold text-sm", getScoreColor(lead.score))}>
                  {lead.score}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">Último contato</span>
            <span className="text-sm text-gray-700 dark:text-gray-300 font-semibold bg-blue-100 dark:bg-blue-900 px-3 py-1 rounded-full">
              {formatLastContact(lead.updated_at)}
            </span>
          </div>
        </div>

        {/* Valores do Lead */}
        {(lead.min_price || lead.max_price) && (
          <div className="space-y-2 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg p-3 border border-green-200 dark:border-green-800">
            <div className="text-sm text-gray-700 dark:text-gray-300 font-semibold flex items-center gap-2">
              <span>💰</span>
              Faixa de Preço
            </div>
            <div className="flex items-center justify-between text-lg">
              {lead.min_price && (
                <span className="text-green-700 dark:text-green-300 font-bold">
                  {formatValue(lead.min_price, getLeadCurrency())}
                </span>
              )}
              {lead.min_price && lead.max_price && (
                <span className="text-gray-500 text-xl">-</span>
              )}
              {lead.max_price && (
                <span className="text-green-700 dark:text-green-300 font-bold">
                  {formatValue(lead.max_price, getLeadCurrency())}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Follow-up Agendado */}
        {hasFollowUp() && (
          <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border-2 border-orange-300 dark:border-orange-700 rounded-lg p-3 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="bg-orange-500 p-2 rounded-full">
                <Bell className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-sm text-orange-800 dark:text-orange-200 font-bold">Follow-up Agendado</div>
                <div className="text-base text-orange-700 dark:text-orange-300 font-semibold">
                  {new Date(lead.follow_up_date!).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Intent and Tags */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-1 min-w-0">
            {getIntentIcon(lead.intent)}
            <Badge 
              variant="secondary" 
              className={cn("text-xs truncate", getIntentColor(lead.intent))}
            >
              {lead.intent}
            </Badge>
          </div>
          <div className="flex space-x-1 flex-shrink-0">
            {lead.contact.tags?.slice(0, 1).map((tag, index) => (
              <Badge key={index} variant="outline" className="text-xs truncate max-w-16">
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        {/* AI Summary */}
        {lead.ai_summary && (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2 lg:p-3">
            <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2">
              {lead.ai_summary}
            </p>
          </div>
        )}

        {/* Histórico de ações da IA */}
        {lead.ai_action_history && lead.ai_action_history.length > 0 && (
          <AIActionHistory
            aiActionHistory={lead.ai_action_history}
            aiActionCount={lead.ai_action_count}
            lastAIAction={lead.last_ai_action}
            lastAIActionDate={lead.last_ai_action_date}
          />
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex space-x-1">
            <Button variant="ghost" size="sm" title="Ligar" className="h-8 w-8 p-0">
              <Phone className="h-3 w-3 lg:h-4 lg:w-4" />
            </Button>
            <Button variant="ghost" size="sm" title="Email" className="h-8 w-8 p-0">
              <Mail className="h-3 w-3 lg:h-4 lg:w-4" />
            </Button>
            <Button variant="ghost" size="sm" title="Mensagem" className="h-8 w-8 p-0">
              <MessageSquare className="h-3 w-3 lg:h-4 lg:w-4" />
            </Button>
            <Button variant="ghost" size="sm" title="Agendar" className="h-8 w-8 p-0">
              <Calendar className="h-3 w-3 lg:h-4 lg:w-4" />
            </Button>
          </div>
          <div className="flex space-x-1">
            <Button variant="ghost" size="sm" title="Favoritar" className="h-8 w-8 p-0">
              <Star className="h-3 w-3 lg:h-4 lg:w-4" />
            </Button>
            <Button variant="ghost" size="sm" title="Mover" className="h-8 w-8 p-0">
              <Move className="h-3 w-3 lg:h-4 lg:w-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}
