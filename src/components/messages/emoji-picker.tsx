'use client'

import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'
import { Smile } from 'lucide-react'

// Categorias de emojis populares
const emojiCategories = {
  'Frequentes': ['😀', '😂', '❤️', '😍', '🤔', '👍', '👎', '🙏', '😊', '😢'],
  'Emoções': ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😙', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶', '😶‍🌫️', '😵', '😵‍💫', '🤯', '🤠', '🥳', '😎', '🤓', '🧐'],
  'Gestos': ['👍', '👎', '👊', '✊', '🤛', '🤜', '🤞', '✌️', '🤟', '🤘', '👌', '🤌', '🤏', '👈', '👉', '👆', '👇', '☝️', '👋', '🤚', '🖐', '✋', '🖖', '👏', '🙌', '🤲', '🤝', '🙏', '✍️', '💪', '🦾', '🦿', '🦵', '🦶'],
  'Objetos': ['❤️', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉', '☸️', '🕎', '🔯', '♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓', '⛎'],
  'Símbolos': ['✅', '❌', '⚠️', '🚫', '⛔', '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '⚫', '⚪', '🟤', '💯', '💢', '💥', '💫', '💦', '💨', '🕳️', '💣', '💬', '👁️‍🗨️', '🗨️', '🗯️', '💭', '💤']
}

const popularEmojis = [
  '😀', '😂', '❤️', '😍', '🤔', '👍', '👎', '🙏', '😊', '😢',
  '😭', '😅', '🤣', '🥰', '😘', '😋', '😎', '🤗', '🤔', '😴',
  '🥳', '😇', '😉', '😁', '🤪', '😝', '🤭', '🤫', '😏', '😌',
  '🙄', '😬', '🤤', '😷', '🤒', '🤕', '🤢', '🤧', '🥵', '🥶',
  '🤯', '🤠', '🤓', '🧐', '👊', '✊', '🤛', '🤜', '✌️', '👌',
  '🤝', '🙌', '👏', '💪', '💯', '✅', '❌', '⚠️', '🚫', '🔴'
]

interface EmojiPickerProps {
  onEmojiSelect: (emoji: string) => void
  disabled?: boolean
  className?: string
}

export function EmojiPicker({ onEmojiSelect, disabled = false, className }: EmojiPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState<'Frequentes' | 'Emoções' | 'Gestos' | 'Objetos' | 'Símbolos'>('Frequentes')
  const [pickerPosition, setPickerPosition] = useState<{ top: number; right: number } | null>(null)
  const pickerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Fechar picker ao clicar fora
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node
      
      // Não fechar se foi no próprio botão
      if (buttonRef.current && buttonRef.current.contains(target)) {
        return
      }
      
      // Não fechar se foi dentro do picker
      if (pickerRef.current && pickerRef.current.contains(target)) {
        return
      }
      
      // Verificar se o clique foi em um botão de emoji dentro do picker
      const clickedElement = target as HTMLElement
      if (clickedElement.closest('[data-emoji-picker]')) {
        return
      }
      
      setIsOpen(false)
      setPickerPosition(null)
    }

    if (isOpen) {
      // Usar um pequeno delay para garantir que o click no emoji seja processado primeiro
      const timeoutId = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside, true) // useCapture = true
      }, 100) // Delay maior para permitir que o click no emoji seja processado

      return () => {
        clearTimeout(timeoutId)
        document.removeEventListener('mousedown', handleClickOutside, true)
      }
    }
  }, [isOpen])

  const handleEmojiClick = (emoji: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    console.log('🎯 Emoji clicked:', emoji)
    onEmojiSelect(emoji)
    setIsOpen(false)
    setPickerPosition(null)
  }

  const getEmojisForCategory = () => {
    if (activeCategory === 'Frequentes') {
      return popularEmojis
    }
    return emojiCategories[activeCategory]
  }

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      setPickerPosition({
        top: rect.top - 320, // altura do picker + margem
        right: window.innerWidth - rect.right
      })
      setIsOpen(prev => !prev)
    }
  }

  return (
    <div className={cn("relative", className)}>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        onMouseDown={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
        disabled={disabled}
        className={cn(
          "h-8 w-8 p-0 flex items-center justify-center rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer",
          isOpen && "bg-gray-100 dark:bg-gray-700",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        style={{ pointerEvents: disabled ? 'none' : 'auto' }}
      >
        <Smile className="h-4 w-4 text-gray-600 dark:text-gray-400" />
      </button>

      {isOpen && pickerPosition && typeof window !== 'undefined' && createPortal(
        <div 
          ref={pickerRef}
          data-emoji-picker="true"
          className="fixed w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl z-[9999]"
          style={{
            top: `${pickerPosition.top}px`,
            right: `${pickerPosition.right}px`,
            visibility: 'visible',
            opacity: 1,
            display: 'block'
          }}
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          {/* Categorias */}
          <div className="flex items-center justify-between p-2 border-b border-gray-200 dark:border-gray-700 gap-1">
            {/* Botão Frequentes */}
            <button
              type="button"
              onClick={() => setActiveCategory('Frequentes')}
              className={cn(
                "px-2 py-1 text-xs font-medium rounded transition-colors",
                activeCategory === 'Frequentes'
                  ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              )}
            >
              ⭐
            </button>
            {/* Outras categorias */}
            {(Object.keys(emojiCategories).filter(c => c !== 'Frequentes') as Array<Exclude<keyof typeof emojiCategories, 'Frequentes'>>).map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category as typeof activeCategory)}
                className={cn(
                  "px-2 py-1 text-xs font-medium rounded transition-colors",
                  activeCategory === category
                    ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                )}
              >
                {category === 'Emoções' ? '😊' : category === 'Gestos' ? '👍' : category === 'Objetos' ? '❤️' : '✅'}
              </button>
            ))}
          </div>

          {/* Grid de Emojis */}
          <div className="p-3 max-h-64 overflow-y-auto">
            <div className="grid grid-cols-8 gap-1">
              {getEmojisForCategory().map((emoji, index) => (
                <button
                  key={`${emoji}-${index}`}
                  type="button"
                  onClick={(e) => handleEmojiClick(emoji, e)}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                  }}
                  className="p-2 text-lg hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors active:scale-90"
                  title={emoji}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}

