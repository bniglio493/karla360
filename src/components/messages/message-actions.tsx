'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { 
  MoreVertical, 
  Reply, 
  Forward, 
  Copy, 
  Star, 
  Trash2, 
  Download,
  Eye,
  Heart,
  Pin,
  PinOff
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

interface MessageActionsProps {
  messageId: string
  messageContent: string
  messageType: string
  mediaInfo?: any
  onReply?: (messageId: string, content: string) => void
  onForward?: (messageId: string, content: string) => void
  onCopy?: (content: string) => void
  onStar?: (messageId: string) => void
  onPin?: (messageId: string) => void
  onDelete?: (messageId: string) => void
  onDownload?: (messageId: string, mediaInfo: any) => void
  onView?: (messageId: string, mediaInfo: any) => void
  onReact?: (messageId: string, emoji: string) => void
  isStarred?: boolean
  isPinned?: boolean
  reaction?: string
}

export function MessageActions({
  messageId,
  messageContent,
  messageType,
  mediaInfo,
  onReply,
  onForward,
  onCopy,
  onStar,
  onPin,
  onDelete,
  onDownload,
  onView,
  onReact,
  isStarred = false,
  isPinned = false,
  reaction
}: MessageActionsProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleAction = (action: () => void) => {
    action()
    setIsOpen(false)
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      console.log('Texto copiado para a área de transferência')
    } catch (err) {
      console.error('Erro ao copiar texto:', err)
      // Fallback para navegadores mais antigos
      const textArea = document.createElement('textarea')
      textArea.value = text
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
    }
  }

  const isMediaMessage = ['image', 'video', 'audio', 'document'].includes(messageType)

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
        {/* Reagir */}
        <DropdownMenuItem 
          onClick={() => handleAction(() => onReact?.(messageId, '👍'))}
          className={reaction === '👍' ? 'bg-blue-50 dark:bg-blue-900/20' : ''}
        >
          <Heart className={cn("h-4 w-4 mr-2", reaction === '👍' && "fill-red-500 text-red-500")} />
          <span className={reaction === '👍' ? 'font-semibold' : ''}>Reagir 👍</span>
          {reaction === '👍' && <span className="ml-auto text-xs">✓</span>}
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => handleAction(() => onReact?.(messageId, '❤️'))}
          className={reaction === '❤️' ? 'bg-blue-50 dark:bg-blue-900/20' : ''}
        >
          <Heart className={cn("h-4 w-4 mr-2", reaction === '❤️' && "fill-red-500 text-red-500")} />
          <span className={reaction === '❤️' ? 'font-semibold' : ''}>Reagir ❤️</span>
          {reaction === '❤️' && <span className="ml-auto text-xs">✓</span>}
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => handleAction(() => onReact?.(messageId, '😂'))}
          className={reaction === '😂' ? 'bg-blue-50 dark:bg-blue-900/20' : ''}
        >
          <Heart className={cn("h-4 w-4 mr-2", reaction === '😂' && "fill-red-500 text-red-500")} />
          <span className={reaction === '😂' ? 'font-semibold' : ''}>Reagir 😂</span>
          {reaction === '😂' && <span className="ml-auto text-xs">✓</span>}
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => handleAction(() => onReact?.(messageId, '😮'))}
          className={reaction === '😮' ? 'bg-blue-50 dark:bg-blue-900/20' : ''}
        >
          <Heart className={cn("h-4 w-4 mr-2", reaction === '😮' && "fill-red-500 text-red-500")} />
          <span className={reaction === '😮' ? 'font-semibold' : ''}>Reagir 😮</span>
          {reaction === '😮' && <span className="ml-auto text-xs">✓</span>}
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => handleAction(() => onReact?.(messageId, '😢'))}
          className={reaction === '😢' ? 'bg-blue-50 dark:bg-blue-900/20' : ''}
        >
          <Heart className={cn("h-4 w-4 mr-2", reaction === '😢' && "fill-red-500 text-red-500")} />
          <span className={reaction === '😢' ? 'font-semibold' : ''}>Reagir 😢</span>
          {reaction === '😢' && <span className="ml-auto text-xs">✓</span>}
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => handleAction(() => onReact?.(messageId, '😡'))}
          className={reaction === '😡' ? 'bg-blue-50 dark:bg-blue-900/20' : ''}
        >
          <Heart className={cn("h-4 w-4 mr-2", reaction === '😡' && "fill-red-500 text-red-500")} />
          <span className={reaction === '😡' ? 'font-semibold' : ''}>Reagir 😡</span>
          {reaction === '😡' && <span className="ml-auto text-xs">✓</span>}
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        {/* Responder */}
        <DropdownMenuItem onClick={() => handleAction(() => onReply?.(messageId, messageContent))}>
          <Reply className="h-4 w-4 mr-2" />
          Responder
        </DropdownMenuItem>
        
        {/* Encaminhar */}
        <DropdownMenuItem onClick={() => handleAction(() => onForward?.(messageId, messageContent))}>
          <Forward className="h-4 w-4 mr-2" />
          Encaminhar
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        {/* Copiar */}
        <DropdownMenuItem onClick={() => handleAction(() => {
          copyToClipboard(messageContent)
          onCopy?.(messageContent)
        })}>
          <Copy className="h-4 w-4 mr-2" />
          Copiar texto
        </DropdownMenuItem>
        
        {/* Favoritar */}
        <DropdownMenuItem 
          onClick={() => handleAction(() => onStar?.(messageId))}
          className={isStarred ? 'bg-yellow-50 dark:bg-yellow-900/20' : ''}
        >
          <Star className={cn("h-4 w-4 mr-2", isStarred && "fill-yellow-500 text-yellow-500")} />
          <span className={isStarred ? 'font-semibold' : ''}>
            {isStarred ? 'Desfavoritar' : 'Favoritar'}
          </span>
          {isStarred && <span className="ml-auto text-xs">✓</span>}
        </DropdownMenuItem>
        
        {/* Fixar mensagem */}
        <DropdownMenuItem 
          onClick={() => handleAction(() => onPin?.(messageId))}
          className={isPinned ? 'bg-blue-50 dark:bg-blue-900/20' : ''}
          disabled={!onPin}
        >
          {isPinned ? (
            <>
              <PinOff className="h-4 w-4 mr-2" />
              <span className="font-semibold">Desfixar mensagem</span>
              <span className="ml-auto text-xs">✓</span>
            </>
          ) : (
            <>
              <Pin className="h-4 w-4 mr-2" />
              Fixar mensagem
            </>
          )}
        </DropdownMenuItem>
        
        {/* Ações específicas para mídia */}
        {isMediaMessage && (
          <>
            <DropdownMenuSeparator />
            
            {/* Visualizar mídia */}
            {onView && (
              <DropdownMenuItem onClick={() => handleAction(() => onView(messageId, mediaInfo))}>
                <Eye className="h-4 w-4 mr-2" />
                Visualizar
              </DropdownMenuItem>
            )}
            
            {/* Download mídia */}
            {onDownload && mediaInfo?.url && (
              <DropdownMenuItem onClick={() => handleAction(() => onDownload(messageId, mediaInfo))}>
                <Download className="h-4 w-4 mr-2" />
                Baixar
              </DropdownMenuItem>
            )}
          </>
        )}
        
        <DropdownMenuSeparator />
        
        {/* Excluir */}
        <DropdownMenuItem 
          onClick={() => handleAction(() => onDelete?.(messageId))}
          className="text-red-600 focus:text-red-600"
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Excluir
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
