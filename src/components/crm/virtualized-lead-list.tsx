'use client'

import { useMemo } from 'react'
// react-window v2 exporta List em vez de FixedSizeList
import { List } from 'react-window'
import { LeadWithDetails } from '@/hooks/use-leads'
import { DraggableLeadCard } from './draggable-lead-card'

interface VirtualizedLeadListProps {
  leads: LeadWithDetails[]
  onUpdateStatus: (leadId: string, newStatus: string) => void
  onUpdateScore: (leadId: string, score: number) => void
  onDelete: (leadId: string) => void
  onEdit: (lead: LeadWithDetails) => void
  openMenuId?: string | null
  onMenuToggle?: (leadId: string) => void
  height?: number
  itemHeight?: number
}

// Altura estimada de um card (ajustar conforme necessário)
const ESTIMATED_CARD_HEIGHT = 200

export function VirtualizedLeadList({
  leads,
  onUpdateStatus,
  onUpdateScore,
  onDelete,
  onEdit,
  openMenuId,
  onMenuToggle,
  height = 600,
  itemHeight = ESTIMATED_CARD_HEIGHT
}: VirtualizedLeadListProps) {
  // Se há poucos leads, não virtualizar (melhor UX)
  const shouldVirtualize = leads.length > 20
  
  // Calcular altura total baseada no número de leads
  const listHeight = useMemo(() => {
    if (!shouldVirtualize) return 'auto'
    const totalHeight = leads.length * itemHeight + 16 // +16 para padding
    return Math.min(totalHeight, height)
  }, [leads.length, itemHeight, height, shouldVirtualize])

  // Se não precisa virtualizar, renderizar normalmente
  if (!shouldVirtualize) {
    if (leads.length === 0) {
      return null
    }
    
    return (
      <div className="space-y-3">
        {leads.map((lead) => (
          <DraggableLeadCard
            key={lead.id}
            lead={lead}
            onUpdateStatus={onUpdateStatus}
            onUpdateScore={onUpdateScore}
            onDelete={onDelete}
            onEdit={onEdit}
            openMenuId={openMenuId}
            onMenuToggle={onMenuToggle}
          />
        ))}
      </div>
    )
  }
  
  // Se não há leads, retornar null
  if (leads.length === 0) {
    return null
  }

  // Renderizar item virtualizado
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const lead = leads[index]
    if (!lead) return null

    return (
      <div style={{ ...style, paddingBottom: index < leads.length - 1 ? 12 : 0 }}>
        <DraggableLeadCard
          lead={lead}
          onUpdateStatus={onUpdateStatus}
          onUpdateScore={onUpdateScore}
          onDelete={onDelete}
          onEdit={onEdit}
          openMenuId={openMenuId}
          onMenuToggle={onMenuToggle}
        />
      </div>
    )
  }

  return (
    <div 
      style={{ position: 'relative', pointerEvents: 'auto' }}
    >
      <List
        height={listHeight as number}
        rowCount={leads.length}
        rowHeight={itemHeight}
        width="100%"
        overscanCount={3} // Renderizar 3 itens extras fora da viewport para scroll suave
        style={{ paddingBottom: 12, pointerEvents: 'auto' }}
        rowComponent={Row}
      />
    </div>
  )
}

