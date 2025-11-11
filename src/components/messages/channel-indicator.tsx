'use client'

import { cn } from '@/lib/utils'
import { ChannelType, getChannelConfig } from '@/lib/unified-types'

interface ChannelIndicatorProps {
  channel: ChannelType
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  className?: string
}

export function ChannelIndicator({ 
  channel, 
  size = 'md', 
  showLabel = false, 
  className 
}: ChannelIndicatorProps) {
  const config = getChannelConfig(channel)
  
  const sizeClasses = {
    sm: 'w-3 h-3 text-xs',
    md: 'w-4 h-4 text-sm',
    lg: 'w-6 h-6 text-base'
  }

  const labelSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  }

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <div 
        className={cn(
          'rounded-full flex items-center justify-center text-white font-medium',
          sizeClasses[size]
        )}
        style={{ backgroundColor: config.color }}
      >
        {config.icon}
      </div>
      {showLabel && (
        <span className={cn('text-gray-600 dark:text-gray-400', labelSizeClasses[size])}>
          {config.displayName}
        </span>
      )}
    </div>
  )
}

interface ChannelBadgeProps {
  channel: ChannelType
  count?: number
  className?: string
}

export function ChannelBadge({ channel, count = 0, className }: ChannelBadgeProps) {
  const config = getChannelConfig(channel)
  
  return (
    <div 
      className={cn(
        'inline-flex items-center gap-1 px-2 py-1 rounded-full text-white text-xs font-medium',
        className
      )}
      style={{ backgroundColor: config.color }}
    >
      <span>{config.icon}</span>
      <span>{config.displayName}</span>
      {count > 0 && (
        <span className="bg-white/20 px-1 rounded-full min-w-[16px] text-center">
          {count}
        </span>
      )}
    </div>
  )
}
