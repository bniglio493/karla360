'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  MoreHorizontal, 
  Trash2, 
  Edit, 
  Copy, 
  Download, 
  Mail, 
  MessageSquare,
  Tag,
  Archive,
  Star,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Users,
  Settings,
  Zap,
  ArrowRight,
  ChevronDown
} from 'lucide-react'
import { cn } from '@/lib/utils'

export interface BulkAction {
  id: string
  label: string
  description?: string
  icon: React.ComponentType<any>
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
  requiresConfirmation?: boolean
  confirmationTitle?: string
  confirmationMessage?: string
  isDangerous?: boolean
  disabled?: boolean
  category?: string
}

export interface BulkActionsProps {
  selectedItems: any[]
  actions: BulkAction[]
  onAction: (actionId: string, items: any[]) => void
  onClearSelection: () => void
  className?: string
  showCount?: boolean
  showActions?: boolean
  maxVisibleActions?: number
  position?: 'top' | 'bottom' | 'floating'
}

const defaultActions: BulkAction[] = [
  {
    id: 'edit',
    label: 'Editar',
    description: 'Editar itens selecionados',
    icon: Edit,
    variant: 'outline',
    category: 'general'
  },
  {
    id: 'delete',
    label: 'Excluir',
    description: 'Excluir itens selecionados',
    icon: Trash2,
    variant: 'destructive',
    requiresConfirmation: true,
    confirmationTitle: 'Confirmar Exclusão',
    confirmationMessage: 'Tem certeza que deseja excluir os itens selecionados? Esta ação não pode ser desfeita.',
    isDangerous: true,
    category: 'danger'
  },
  {
    id: 'copy',
    label: 'Duplicar',
    description: 'Duplicar itens selecionados',
    icon: Copy,
    variant: 'outline',
    category: 'general'
  },
  {
    id: 'export',
    label: 'Exportar',
    description: 'Exportar itens selecionados',
    icon: Download,
    variant: 'outline',
    category: 'export'
  },
  {
    id: 'email',
    label: 'Enviar Email',
    description: 'Enviar email para itens selecionados',
    icon: Mail,
    variant: 'outline',
    category: 'communication'
  },
  {
    id: 'whatsapp',
    label: 'Enviar WhatsApp',
    description: 'Enviar mensagem via WhatsApp',
    icon: MessageSquare,
    variant: 'outline',
    category: 'communication'
  },
  {
    id: 'tag',
    label: 'Adicionar Tag',
    description: 'Adicionar tags aos itens selecionados',
    icon: Tag,
    variant: 'outline',
    category: 'organization'
  },
  {
    id: 'archive',
    label: 'Arquivar',
    description: 'Arquivar itens selecionados',
    icon: Archive,
    variant: 'outline',
    category: 'organization'
  },
  {
    id: 'star',
    label: 'Marcar como Favorito',
    description: 'Marcar itens como favoritos',
    icon: Star,
    variant: 'outline',
    category: 'organization'
  },
  {
    id: 'approve',
    label: 'Aprovar',
    description: 'Aprovar itens selecionados',
    icon: CheckCircle,
    variant: 'default',
    category: 'workflow'
  },
  {
    id: 'reject',
    label: 'Rejeitar',
    description: 'Rejeitar itens selecionados',
    icon: XCircle,
    variant: 'destructive',
    requiresConfirmation: true,
    confirmationTitle: 'Confirmar Rejeição',
    confirmationMessage: 'Tem certeza que deseja rejeitar os itens selecionados?',
    category: 'workflow'
  },
  {
    id: 'schedule',
    label: 'Agendar',
    description: 'Agendar ação para itens selecionados',
    icon: Clock,
    variant: 'outline',
    category: 'workflow'
  },
  {
    id: 'assign',
    label: 'Atribuir',
    description: 'Atribuir itens a usuários',
    icon: Users,
    variant: 'outline',
    category: 'workflow'
  },
  {
    id: 'automate',
    label: 'Automatizar',
    description: 'Criar automação para itens selecionados',
    icon: Zap,
    variant: 'outline',
    category: 'automation'
  }
]

export function BulkActions({
  selectedItems,
  actions = defaultActions,
  onAction,
  onClearSelection,
  className,
  showCount = true,
  showActions = true,
  maxVisibleActions = 5,
  position = 'floating'
}: BulkActionsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [pendingAction, setPendingAction] = useState<BulkAction | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const selectedCount = selectedItems.length
  const visibleActions = actions.slice(0, maxVisibleActions)
  const hiddenActions = actions.slice(maxVisibleActions)

  // Group actions by category
  const groupedActions = actions.reduce((acc, action) => {
    const category = action.category || 'general'
    if (!acc[category]) {
      acc[category] = []
    }
    acc[category].push(action)
    return acc
  }, {} as Record<string, BulkAction[]>)

  const handleAction = async (action: BulkAction) => {
    if (action.requiresConfirmation) {
      setPendingAction(action)
      setShowConfirmation(true)
      return
    }

    await executeAction(action)
  }

  const executeAction = async (action: BulkAction) => {
    setIsProcessing(true)
    try {
      await onAction(action.id, selectedItems)
      setIsOpen(false)
    } catch (error) {
      console.error('Error executing bulk action:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleConfirm = async () => {
    if (pendingAction) {
      await executeAction(pendingAction)
      setShowConfirmation(false)
      setPendingAction(null)
    }
  }

  const handleCancel = () => {
    setShowConfirmation(false)
    setPendingAction(null)
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'general':
        return Settings
      case 'danger':
        return AlertTriangle
      case 'export':
        return Download
      case 'communication':
        return MessageSquare
      case 'organization':
        return Tag
      case 'workflow':
        return Clock
      case 'automation':
        return Zap
      default:
        return MoreHorizontal
    }
  }

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'general':
        return 'Geral'
      case 'danger':
        return 'Perigoso'
      case 'export':
        return 'Exportar'
      case 'communication':
        return 'Comunicação'
      case 'organization':
        return 'Organização'
      case 'workflow':
        return 'Workflow'
      case 'automation':
        return 'Automação'
      default:
        return category
    }
  }

  if (selectedCount === 0) return null

  const content = (
    <Card className={cn(
      "shadow-lg border border-gray-200 dark:border-gray-700",
      position === 'floating' && "fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50",
      className
    )}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          {/* Selection Info */}
          <div className="flex items-center space-x-3">
            {showCount && (
              <Badge variant="secondary" className="text-sm">
                {selectedCount} item(s) selecionado(s)
              </Badge>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearSelection}
              className="text-gray-500 hover:text-gray-700"
            >
              <XCircle className="h-4 w-4 mr-1" />
              Limpar
            </Button>
          </div>

          {/* Actions */}
          {showActions && (
            <div className="flex items-center space-x-2">
              {/* Visible Actions */}
              {visibleActions.map(action => (
                <Button
                  key={action.id}
                  variant={action.variant || 'outline'}
                  size="sm"
                  onClick={() => handleAction(action)}
                  disabled={action.disabled || isProcessing}
                  className={cn(
                    "flex items-center space-x-1",
                    action.isDangerous && "text-red-600 hover:text-red-700"
                  )}
                >
                  <action.icon className="h-4 w-4" />
                  <span>{action.label}</span>
                </Button>
              ))}

              {/* More Actions Dropdown */}
              {hiddenActions.length > 0 && (
                <div className="relative">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center space-x-1"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                    <span>Mais</span>
                    <ChevronDown className="h-3 w-3" />
                  </Button>

                  {isOpen && (
                    <div className="absolute bottom-full right-0 mb-2 w-64 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10">
                      <div className="p-2 max-h-96 overflow-y-auto">
                        {Object.entries(groupedActions).map(([category, categoryActions]) => (
                          <div key={category} className="mb-4 last:mb-0">
                            <div className="flex items-center space-x-2 px-2 py-1 text-xs font-medium text-gray-500 uppercase tracking-wide">
                              {React.createElement(getCategoryIcon(category), { className: "h-3 w-3" })}
                              <span>{getCategoryLabel(category)}</span>
                            </div>
                            <div className="space-y-1">
                              {categoryActions.map(action => (
                                <button
                                  key={action.id}
                                  onClick={() => handleAction(action)}
                                  disabled={action.disabled || isProcessing}
                                  className={cn(
                                    "w-full flex items-center space-x-2 px-2 py-2 text-sm rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-left",
                                    action.isDangerous && "text-red-600 hover:text-red-700",
                                    action.disabled && "opacity-50 cursor-not-allowed"
                                  )}
                                >
                                  <action.icon className="h-4 w-4" />
                                  <div>
                                    <div className="font-medium">{action.label}</div>
                                    {action.description && (
                                      <div className="text-xs text-gray-500">{action.description}</div>
                                    )}
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <>
      {content}

      {/* Confirmation Modal */}
      {showConfirmation && pendingAction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-96">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-red-100 rounded-full">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">
                      {pendingAction.confirmationTitle || 'Confirmar Ação'}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {pendingAction.confirmationMessage || 'Tem certeza que deseja continuar?'}
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                  <p className="text-sm">
                    <strong>{selectedCount}</strong> item(s) será(ão) afetado(s) por esta ação.
                  </p>
                </div>

                <div className="flex items-center justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={handleCancel}
                    disabled={isProcessing}
                  >
                    Cancelar
                  </Button>
                  <Button
                    variant={pendingAction.isDangerous ? 'destructive' : 'default'}
                    onClick={handleConfirm}
                    disabled={isProcessing}
                  >
                    {isProcessing ? 'Processando...' : 'Confirmar'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}

