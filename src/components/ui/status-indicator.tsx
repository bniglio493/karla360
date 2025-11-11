'use client'

import { cn } from '@/lib/utils'

interface StatusIndicatorProps {
  status: 'online' | 'offline' | 'away' | 'busy' | 'pending' | 'success' | 'error' | 'warning'
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  label?: string
  className?: string
}

export function StatusIndicator({ 
  status, 
  size = 'md', 
  showLabel = false,
  label,
  className 
}: StatusIndicatorProps) {
  const getStatusClasses = () => {
    switch (status) {
      case 'online':
      case 'success':
        return 'bg-green-500'
      case 'offline':
      case 'error':
        return 'bg-red-500'
      case 'away':
      case 'warning':
        return 'bg-yellow-500'
      case 'busy':
        return 'bg-red-600'
      case 'pending':
        return 'bg-gray-400'
      default:
        return 'bg-gray-400'
    }
  }

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'h-2 w-2'
      case 'md':
        return 'h-3 w-3'
      case 'lg':
        return 'h-4 w-4'
      default:
        return 'h-3 w-3'
    }
  }

  const getLabel = () => {
    if (label) return label
    
    switch (status) {
      case 'online':
        return 'Online'
      case 'offline':
        return 'Offline'
      case 'away':
        return 'Ausente'
      case 'busy':
        return 'Ocupado'
      case 'pending':
        return 'Pendente'
      case 'success':
        return 'Sucesso'
      case 'error':
        return 'Erro'
      case 'warning':
        return 'Atenção'
      default:
        return status
    }
  }

  return (
    <div className={cn('flex items-center space-x-2', className)}>
      <div
        className={cn(
          'rounded-full',
          getStatusClasses(),
          getSizeClasses()
        )}
      />
      {showLabel && (
        <span className="text-sm text-gray-600">
          {getLabel()}
        </span>
      )}
    </div>
  )
}
