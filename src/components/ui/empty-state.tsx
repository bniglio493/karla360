'use client'

import { Button } from '@/components/ui/button'
import { 
  Plus, 
  Search, 
  FileText, 
  Users, 
  Building2,
  BarChart3,
  CreditCard,
  Settings,
  AlertCircle
} from 'lucide-react'

interface EmptyStateProps {
  icon?: 'plus' | 'search' | 'file' | 'users' | 'building' | 'chart' | 'card' | 'settings' | 'alert'
  title: string
  description: string
  action?: {
    label: string
    onClick: () => void
  }
  secondaryAction?: {
    label: string
    onClick: () => void
  }
}

export function EmptyState({ 
  icon = 'alert', 
  title, 
  description, 
  action, 
  secondaryAction 
}: EmptyStateProps) {
  const getIcon = () => {
    const iconProps = { className: "h-12 w-12 text-gray-400" }
    
    switch (icon) {
      case 'plus':
        return <Plus {...iconProps} />
      case 'search':
        return <Search {...iconProps} />
      case 'file':
        return <FileText {...iconProps} />
      case 'users':
        return <Users {...iconProps} />
      case 'building':
        return <Building2 {...iconProps} />
      case 'chart':
        return <BarChart3 {...iconProps} />
      case 'card':
        return <CreditCard {...iconProps} />
      case 'settings':
        return <Settings {...iconProps} />
      case 'alert':
        return <AlertCircle {...iconProps} />
      default:
        return <AlertCircle {...iconProps} />
    }
  }

  return (
    <div className="text-center py-12">
      <div className="mx-auto h-24 w-24 text-gray-400">
        {getIcon()}
      </div>
      <h3 className="mt-2 text-sm font-medium text-gray-900">{title}</h3>
      <p className="mt-1 text-sm text-gray-500">{description}</p>
      <div className="mt-6">
        {action && (
          <Button onClick={action.onClick}>
            {action.label}
          </Button>
        )}
        {secondaryAction && (
          <Button 
            variant="outline" 
            className="ml-3"
            onClick={secondaryAction.onClick}
          >
            {secondaryAction.label}
          </Button>
        )}
      </div>
    </div>
  )
}
