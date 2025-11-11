'use client'

import { useEffect, useCallback, useRef } from 'react'

export interface KeyboardShortcut {
  key: string
  ctrlKey?: boolean
  shiftKey?: boolean
  altKey?: boolean
  metaKey?: boolean
  description: string
  action: () => void
  disabled?: boolean
  preventDefault?: boolean
  stopPropagation?: boolean
}

export interface UseKeyboardShortcutsOptions {
  shortcuts: KeyboardShortcut[]
  enabled?: boolean
  target?: HTMLElement | null
  preventDefault?: boolean
  stopPropagation?: boolean
}

export function useKeyboardShortcuts({
  shortcuts,
  enabled = true,
  target,
  preventDefault = true,
  stopPropagation = false
}: UseKeyboardShortcutsOptions) {
  const shortcutsRef = useRef(shortcuts)

  // Update shortcuts ref when shortcuts change
  useEffect(() => {
    shortcutsRef.current = shortcuts
  }, [shortcuts])

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return

    const activeShortcuts = shortcutsRef.current.filter(s => !s.disabled)
    
    for (const shortcut of activeShortcuts) {
      const {
        key,
        ctrlKey = false,
        shiftKey = false,
        altKey = false,
        metaKey = false,
        action,
        preventDefault: shortcutPreventDefault = preventDefault,
        stopPropagation: shortcutStopPropagation = stopPropagation
      } = shortcut

      // Check if the key combination matches
      const keyMatches = event.key.toLowerCase() === key.toLowerCase()
      const ctrlMatches = event.ctrlKey === ctrlKey
      const shiftMatches = event.shiftKey === shiftKey
      const altMatches = event.altKey === altKey
      const metaMatches = event.metaKey === metaKey

      if (keyMatches && ctrlMatches && shiftMatches && altMatches && metaMatches) {
        if (shortcutPreventDefault) {
          event.preventDefault()
        }
        
        if (shortcutStopPropagation) {
          event.stopPropagation()
        }

        action()
        break // Only execute the first matching shortcut
      }
    }
  }, [enabled, preventDefault, stopPropagation])

  useEffect(() => {
    const targetElement = target || document
    targetElement.addEventListener('keydown', handleKeyDown)

    return () => {
      targetElement.removeEventListener('keydown', handleKeyDown)
    }
  }, [handleKeyDown, target])
}

// Predefined shortcut sets
export const CommonShortcuts = {
  // Navigation
  GLOBAL_SEARCH: {
    key: 'k',
    ctrlKey: true,
    description: 'Busca global',
    action: () => {
      // This would be implemented by the parent component
      console.log('Global search triggered')
    }
  },
  
  NEW_ITEM: {
    key: 'n',
    ctrlKey: true,
    description: 'Novo item',
    action: () => {
      console.log('New item triggered')
    }
  },
  
  SAVE: {
    key: 's',
    ctrlKey: true,
    description: 'Salvar',
    action: () => {
      console.log('Save triggered')
    }
  },
  
  // Navigation
  ESCAPE: {
    key: 'Escape',
    description: 'Fechar/Cancelar',
    action: () => {
      console.log('Escape triggered')
    }
  },
  
  ENTER: {
    key: 'Enter',
    description: 'Confirmar/Executar',
    action: () => {
      console.log('Enter triggered')
    }
  },
  
  // Arrow keys
  ARROW_UP: {
    key: 'ArrowUp',
    description: 'Mover para cima',
    action: () => {
      console.log('Arrow up triggered')
    }
  },
  
  ARROW_DOWN: {
    key: 'ArrowDown',
    description: 'Mover para baixo',
    action: () => {
      console.log('Arrow down triggered')
    }
  },
  
  ARROW_LEFT: {
    key: 'ArrowLeft',
    description: 'Mover para esquerda',
    action: () => {
      console.log('Arrow left triggered')
    }
  },
  
  ARROW_RIGHT: {
    key: 'ArrowRight',
    description: 'Mover para direita',
    action: () => {
      console.log('Arrow right triggered')
    }
  },
  
  // Tab navigation
  TAB: {
    key: 'Tab',
    description: 'Próximo elemento',
    action: () => {
      console.log('Tab triggered')
    }
  },
  
  SHIFT_TAB: {
    key: 'Tab',
    shiftKey: true,
    description: 'Elemento anterior',
    action: () => {
      console.log('Shift+Tab triggered')
    }
  }
}

export const DashboardShortcuts = {
  // Dashboard navigation
  DASHBOARD: {
    key: '1',
    ctrlKey: true,
    description: 'Ir para Dashboard',
    action: () => {
      window.location.href = '/dashboard'
    }
  },
  
  INBOX: {
    key: '2',
    ctrlKey: true,
    description: 'Ir para Inbox',
    action: () => {
      window.location.href = '/dashboard/inbox'
    }
  },
  
  CRM: {
    key: '3',
    ctrlKey: true,
    description: 'Ir para CRM',
    action: () => {
      window.location.href = '/dashboard/crm'
    }
  },
  
  PROPERTIES: {
    key: '4',
    ctrlKey: true,
    description: 'Ir para Propriedades',
    action: () => {
      window.location.href = '/dashboard/properties'
    }
  },
  
  ANALYTICS: {
    key: '5',
    ctrlKey: true,
    description: 'Ir para Analytics',
    action: () => {
      window.location.href = '/dashboard/analytics'
    }
  },
  
  // Quick actions
  NEW_LEAD: {
    key: 'n',
    ctrlKey: true,
    shiftKey: true,
    description: 'Novo Lead',
    action: () => {
      console.log('New lead triggered')
    }
  },
  
  NEW_PROPERTY: {
    key: 'p',
    ctrlKey: true,
    shiftKey: true,
    description: 'Nova Propriedade',
    action: () => {
      console.log('New property triggered')
    }
  },
  
  EXPORT: {
    key: 'e',
    ctrlKey: true,
    shiftKey: true,
    description: 'Exportar dados',
    action: () => {
      console.log('Export triggered')
    }
  },
  
  REFRESH: {
    key: 'r',
    ctrlKey: true,
    description: 'Atualizar página',
    action: () => {
      window.location.reload()
    }
  }
}

export const TableShortcuts = {
  // Table navigation
  SELECT_ALL: {
    key: 'a',
    ctrlKey: true,
    description: 'Selecionar todos',
    action: () => {
      console.log('Select all triggered')
    }
  },
  
  DESELECT_ALL: {
    key: 'd',
    ctrlKey: true,
    description: 'Desselecionar todos',
    action: () => {
      console.log('Deselect all triggered')
    }
  },
  
  DELETE_SELECTED: {
    key: 'Delete',
    description: 'Excluir selecionados',
    action: () => {
      console.log('Delete selected triggered')
    }
  },
  
  EDIT_SELECTED: {
    key: 'e',
    ctrlKey: true,
    description: 'Editar selecionados',
    action: () => {
      console.log('Edit selected triggered')
    }
  },
  
  COPY_SELECTED: {
    key: 'c',
    ctrlKey: true,
    description: 'Copiar selecionados',
    action: () => {
      console.log('Copy selected triggered')
    }
  }
}

export const ModalShortcuts = {
  // Modal actions
  CLOSE_MODAL: {
    key: 'Escape',
    description: 'Fechar modal',
    action: () => {
      console.log('Close modal triggered')
    }
  },
  
  CONFIRM_MODAL: {
    key: 'Enter',
    description: 'Confirmar modal',
    action: () => {
      console.log('Confirm modal triggered')
    }
  },
  
  CANCEL_MODAL: {
    key: 'Escape',
    description: 'Cancelar modal',
    action: () => {
      console.log('Cancel modal triggered')
    }
  }
}

// Hook for specific shortcut categories
export function useDashboardShortcuts(actions: Partial<typeof DashboardShortcuts>) {
  const shortcuts = Object.entries(DashboardShortcuts).map(([key, shortcut]) => ({
    ...shortcut,
    action: actions[key as keyof typeof DashboardShortcuts]?.action || shortcut.action
  }))

  useKeyboardShortcuts({ shortcuts })
}

export function useTableShortcuts(actions: Partial<typeof TableShortcuts>) {
  const shortcuts = Object.entries(TableShortcuts).map(([key, shortcut]) => ({
    ...shortcut,
    action: actions[key as keyof typeof TableShortcuts]?.action || shortcut.action
  }))

  useKeyboardShortcuts({ shortcuts })
}

export function useModalShortcuts(actions: Partial<typeof ModalShortcuts>) {
  const shortcuts = Object.entries(ModalShortcuts).map(([key, shortcut]) => ({
    ...shortcut,
    action: actions[key as keyof typeof ModalShortcuts]?.action || shortcut.action
  }))

  useKeyboardShortcuts({ shortcuts })
}

// Utility function to format shortcut display
export function formatShortcut(shortcut: KeyboardShortcut): string {
  const parts: string[] = []
  
  if (shortcut.ctrlKey) parts.push('Ctrl')
  if (shortcut.shiftKey) parts.push('Shift')
  if (shortcut.altKey) parts.push('Alt')
  if (shortcut.metaKey) parts.push('Cmd')
  
  parts.push(shortcut.key)
  
  return parts.join(' + ')
}

// Utility function to check if a key combination is available
export function isShortcutAvailable(
  key: string,
  ctrlKey = false,
  shiftKey = false,
  altKey = false,
  metaKey = false,
  existingShortcuts: KeyboardShortcut[] = []
): boolean {
  return !existingShortcuts.some(shortcut => 
    shortcut.key.toLowerCase() === key.toLowerCase() &&
    shortcut.ctrlKey === ctrlKey &&
    shortcut.shiftKey === shiftKey &&
    shortcut.altKey === altKey &&
    shortcut.metaKey === metaKey
  )
}

