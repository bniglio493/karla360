'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { LeadWithDetails } from '@/hooks/use-leads'
import { DraggableLeadCard } from './draggable-lead-card'
import { VirtualizedLeadList } from './virtualized-lead-list'

interface DropZoneProps {
  stage: {
    id: string
    name: string
    color: string
    count: number
    leads: LeadWithDetails[]
  }
  onUpdateStatus: (leadId: string, newStatus: string) => void
  onUpdateScore: (leadId: string, score: number) => void
  onDelete: (leadId: string) => void
  onEdit: (lead: LeadWithDetails) => void
  openMenuId?: string | null
  onMenuToggle?: (leadId: string) => void
}

export function DropZone({
  stage,
  onUpdateStatus,
  onUpdateScore,
  onDelete,
  onEdit,
  openMenuId,
  onMenuToggle
}: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)

  // ✅ LOG: Verificar leads recebidos
  console.log(`📦 [DropZone ${stage.id}] Recebido:`, {
    stageId: stage.id,
    stageName: stage.name,
    count: stage.count,
    leadsLength: stage.leads.length,
    leadsIds: stage.leads.map(l => l.id)
  })

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    // Verificar se pode arrastar para este estágio
    // Usar types em vez de getData durante dragOver para melhor compatibilidade
    const hasTextData = e.dataTransfer.types.includes('text/plain') || 
                        e.dataTransfer.types.includes('application/json')
    console.log('handleDragOver - hasTextData:', hasTextData, 'stageId:', stage.id, 'types:', e.dataTransfer.types)
    
    // Para simplificar, permitir drop se há dados de texto
    const canDrop = hasTextData && stage.id !== 'new_ai'
    console.log('handleDragOver - canDrop:', canDrop)
    
    if (canDrop) {
      e.dataTransfer.dropEffect = 'move'
      setIsDragOver(true)
      console.log('handleDragOver - drag over ativado')
    } else {
      e.dataTransfer.dropEffect = 'none'
      setIsDragOver(false)
      console.log('handleDragOver - drag over desativado')
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    // Só limpar o drag over se realmente saiu da zona
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX
    const y = e.clientY
    
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      console.log('handleDragLeave - stageId:', stage.id, 'realmente saiu da zona')
      setIsDragOver(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
    
    try {
      // Tentar obter leadId de múltiplas fontes
      let leadId = e.dataTransfer.getData('text/plain')
      
      // Se não encontrou em text/plain, tentar application/json
      if (!leadId) {
        try {
          const jsonData = e.dataTransfer.getData('application/json')
          if (jsonData) {
            const parsed = JSON.parse(jsonData)
            leadId = parsed.leadId
          }
        } catch (jsonError) {
          console.warn('Erro ao parsear JSON do drag:', jsonError)
        }
      }
      
      console.log('DropZone handleDrop - leadId:', leadId, 'stageId:', stage.id, 'all types:', e.dataTransfer.types)
      
      if (!leadId) {
        console.log('Drop rejeitado - nenhum leadId encontrado')
        return
      }
      
      const canDrop = canDropLead(leadId, stage.id)
      console.log('DropZone handleDrop - canDrop:', canDrop)
      
      if (canDrop) {
        console.log('Executando updateStatus - leadId:', leadId, 'stageId:', stage.id)
        onUpdateStatus(leadId, stage.id)
      } else {
        console.log('Drop rejeitado - leadId:', leadId, 'stageId:', stage.id, 'canDrop:', canDrop)
      }
    } catch (error) {
      console.error('Erro no handleDrop:', error)
    }
  }

  // Função para verificar se pode arrastar um lead para este estágio
  const canDropLead = (leadId: string, targetStageId: string) => {
    console.log('canDropLead - leadId:', leadId, 'targetStageId:', targetStageId)
    
    // Não pode arrastar leads para "Novos Leads IA" - apenas sair de lá
    if (targetStageId === 'new_ai') {
      console.log('canDropLead - rejeitado: não pode arrastar para new_ai')
      return false
    }
    
    // Pode arrastar de qualquer lugar para qualquer outro estágio (exceto new_ai)
    console.log('canDropLead - permitido para estágio:', targetStageId)
    return true
  }

  return (
    <div
      className={cn(
        "crm-stage-card",
        stage.id === 'new_ai' && "opacity-75",
        isDragOver && "drag-over"
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <Card className={cn(
        'h-full min-h-[400px] md:min-h-[600px] relative transition-all duration-200',
        isDragOver && 'ring-2 ring-blue-500 ring-opacity-50 bg-blue-50',
        stage.id === 'new_ai' && 'border-purple-200'
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      >
        <CardHeader className="crm-stage-header pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className={cn("w-3 h-3 rounded-full", stage.color)} />
              <CardTitle className="text-sm font-medium">
                {stage.name}
              </CardTitle>
              {stage.id === 'new_ai' && (
                <span className="text-xs text-purple-600 italic">
                  (Apenas saída)
                </span>
              )}
            </div>
            <Badge variant="secondary">
              {stage.count}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent 
          className={cn(
            'crm-stage-content h-full overflow-hidden',
            isDragOver && 'bg-blue-50'
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {stage.leads.length === 0 ? (
            <div className={cn(
              'text-center py-8 text-gray-500 transition-colors duration-200',
              isDragOver && 'text-blue-600'
            )}>
              {isDragOver ? (
                <div className="space-y-2">
                  <div className="w-8 h-8 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 text-lg">+</span>
                  </div>
                  <p className="text-sm font-medium">Solte o lead aqui</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="w-8 h-8 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                    <span className="text-gray-400 text-lg">+</span>
                  </div>
                  <p className="text-sm">
                    {stage.id === 'new_ai' 
                      ? 'Aguardando leads da IA...' 
                      : 'Nenhum lead neste estágio'
                    }
                  </p>
                  {stage.id !== 'new_ai' && (
                    <p className="text-xs text-gray-400">Arraste leads aqui</p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <VirtualizedLeadList
              leads={stage.leads}
              onUpdateStatus={onUpdateStatus}
              onUpdateScore={onUpdateScore}
              onDelete={onDelete}
              onEdit={onEdit}
              openMenuId={openMenuId}
              onMenuToggle={onMenuToggle}
              height={600}
              itemHeight={200}
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
