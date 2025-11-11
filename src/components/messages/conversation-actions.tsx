'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { 
  MoreVertical, 
  Star, 
  Archive, 
  Trash2, 
  Bell, 
  BellOff,
  Pin,
  PinOff,
  Volume2,
  VolumeX,
  UserPlus,
  Share,
  Download,
  Flag
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface ConversationActionsProps {
  conversationId: string
  isStarred?: boolean
  isArchived?: boolean
  isPinned?: boolean
  isMuted?: boolean
  onStar?: (conversationId: string) => void
  onArchive?: (conversationId: string) => void
  onPin?: (conversationId: string) => void
  onMute?: (conversationId: string) => void
  onDelete?: (conversationId: string) => void
  onAddContact?: (conversationId: string) => void
  onShare?: (conversationId: string) => void
  onExport?: (conversationId: string) => void
  onSave?: (conversationId: string) => void
  onReport?: (conversationId: string) => void
}

export function ConversationActions({
  conversationId,
  isStarred = false,
  isArchived = false,
  isPinned = false,
  isMuted = false,
  onStar,
  onArchive,
  onPin,
  onMute,
  onDelete,
  onAddContact,
  onShare,
  onExport,
  onSave,
  onReport
}: ConversationActionsProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleAction = (action: () => void) => {
    action()
    setIsOpen(false)
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600 shadow-sm hover:shadow-md transition-all z-20"
        >
          <MoreVertical className="h-4 w-4 text-gray-600 dark:text-gray-300" />
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-48 z-50">
        {/* Favoritar/Desfavoritar */}
        <DropdownMenuItem onClick={() => handleAction(() => onStar?.(conversationId))}>
          {isStarred ? (
            <>
              <Star className="h-4 w-4 mr-2 text-yellow-500 fill-current" />
              Desfavoritar
            </>
          ) : (
            <>
              <Star className="h-4 w-4 mr-2" />
              Favoritar
            </>
          )}
        </DropdownMenuItem>
        
        {/* Fixar/Desfixar */}
        <DropdownMenuItem onClick={() => handleAction(() => onPin?.(conversationId))}>
          {isPinned ? (
            <>
              <PinOff className="h-4 w-4 mr-2" />
              Desfixar
            </>
          ) : (
            <>
              <Pin className="h-4 w-4 mr-2" />
              Fixar
            </>
          )}
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        {/* Silenciar/Ativar notificações */}
        <DropdownMenuItem onClick={() => handleAction(() => onMute?.(conversationId))}>
          {isMuted ? (
            <>
              <Volume2 className="h-4 w-4 mr-2" />
              Ativar notificações
            </>
          ) : (
            <>
              <VolumeX className="h-4 w-4 mr-2" />
              Silenciar
            </>
          )}
        </DropdownMenuItem>
        
        {/* Adicionar aos contatos */}
        <DropdownMenuItem onClick={() => handleAction(() => onAddContact?.(conversationId))}>
          <UserPlus className="h-4 w-4 mr-2" />
          Adicionar aos contatos
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        {/* Compartilhar */}
        <DropdownMenuItem onClick={() => handleAction(() => onShare?.(conversationId))}>
          <Share className="h-4 w-4 mr-2" />
          Compartilhar conversa
        </DropdownMenuItem>
        
        {/* Salvar/Exportar */}
        <DropdownMenuItem onClick={() => handleAction(() => onSave?.(conversationId) || onExport?.(conversationId))}>
          <Download className="h-4 w-4 mr-2" />
          Salvar conversa
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        {/* Arquivar/Desarquivar */}
        <DropdownMenuItem onClick={() => handleAction(() => onArchive?.(conversationId))}>
          {isArchived ? (
            <>
              <Archive className="h-4 w-4 mr-2" />
              Desarquivar
            </>
          ) : (
            <>
              <Archive className="h-4 w-4 mr-2" />
              Arquivar
            </>
          )}
        </DropdownMenuItem>
        
        {/* Denunciar */}
        <DropdownMenuItem onClick={() => handleAction(() => onReport?.(conversationId))}>
          <Flag className="h-4 w-4 mr-2" />
          Denunciar
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        {/* Excluir */}
        <DropdownMenuItem 
          onClick={() => handleAction(() => onDelete?.(conversationId))}
          className="text-red-600 focus:text-red-600"
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Excluir conversa
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
