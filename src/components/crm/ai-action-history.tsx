'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Bot, 
  Clock, 
  CheckCircle, 
  ArrowRight, 
  Plus,
  Eye,
  EyeOff
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface AIActionHistoryProps {
  aiActionHistory: any[] | null
  aiActionCount: number | null
  lastAIAction: string | null
  lastAIActionDate: string | null
}

export function AIActionHistory({ 
  aiActionHistory, 
  aiActionCount, 
  lastAIAction, 
  lastAIActionDate 
}: AIActionHistoryProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  if (!aiActionHistory || aiActionHistory.length === 0) {
    return null
  }

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'created':
        return <Plus className="h-4 w-4 text-green-500" />
      case 'status_changed':
        return <ArrowRight className="h-4 w-4 text-blue-500" />
      case 'moved':
        return <ArrowRight className="h-4 w-4 text-purple-500" />
      default:
        return <Bot className="h-4 w-4 text-gray-500" />
    }
  }

  const getActionColor = (action: string) => {
    switch (action) {
      case 'created':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'status_changed':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'moved':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getActionText = (action: string) => {
    switch (action) {
      case 'created':
        return 'Criado pela IA'
      case 'status_changed':
        return 'Status alterado pela IA'
      case 'moved':
        return 'Movido pela IA'
      default:
        return 'Ação da IA'
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) {
      return 'Agora'
    } else if (diffInHours < 24) {
      return `${diffInHours}h atrás`
    } else {
      const diffInDays = Math.floor(diffInHours / 24)
      return `${diffInDays} dia${diffInDays > 1 ? 's' : ''} atrás`
    }
  }

  const recentActions = aiActionHistory.slice(-3) // Últimas 3 ações
  const allActions = aiActionHistory

  return (
    <div className="space-y-2">
      {/* Resumo das ações */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-purple-500" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Ações da IA
          </span>
          <Badge variant="secondary" className="text-xs">
            {aiActionCount || 0}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
          className="h-6 w-6 p-0"
        >
          {isExpanded ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
        </Button>
      </div>

      {/* Ações recentes (sempre visíveis) */}
      <div className="space-y-1">
        {recentActions.map((action, index) => (
          <div
            key={index}
            className="flex items-center gap-2 p-2 rounded-md bg-gray-50 dark:bg-gray-800"
          >
            {getActionIcon(action.action)}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                {getActionText(action.action)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {formatDate(action.timestamp)}
              </p>
            </div>
            <Badge 
              variant="outline" 
              className={`text-xs ${getActionColor(action.action)}`}
            >
              {action.action}
            </Badge>
          </div>
        ))}
      </div>

      {/* Histórico completo (expandido) */}
      {isExpanded && allActions.length > 3 && (
        <Card className="mt-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Histórico Completo da IA</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {allActions.map((action, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  {getActionIcon(action.action)}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      {getActionText(action.action)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(action.timestamp)}
                    </p>
                    {action.details && (
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        {action.details}
                      </p>
                    )}
                  </div>
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${getActionColor(action.action)}`}
                  >
                    {action.action}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
