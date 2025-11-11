'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Clock, 
  Plus, 
  Check, 
  AlertTriangle, 
  Calendar,
  Phone,
  Mail,
  Users,
  FileText,
  MoreVertical
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useReminders } from '@/hooks/use-reminders'
import { Reminder } from '@/hooks/use-reminders'

export function RemindersPanel() {
  const [isOpen, setIsOpen] = useState(false)
  const { 
    reminders, 
    loading, 
    getTodaysReminders, 
    getOverdueReminders, 
    markAsCompleted,
    deleteReminder 
  } = useReminders()

  const todaysReminders = getTodaysReminders()
  const overdueReminders = getOverdueReminders()
  const totalPending = todaysReminders.length + overdueReminders.length

  const getReminderIcon = (type: string) => {
    switch (type) {
      case 'call':
        return <Phone className="h-4 w-4" />
      case 'email':
        return <Mail className="h-4 w-4" />
      case 'meeting':
        return <Users className="h-4 w-4" />
      case 'proposal':
        return <FileText className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const formatDueDate = (dueDate: string) => {
    const date = new Date(dueDate)
    const now = new Date()
    const diffInHours = (date.getTime() - now.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 0) {
      return 'Atrasado'
    } else if (diffInHours < 24) {
      return `Hoje às ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
    } else if (diffInHours < 48) {
      return `Amanhã às ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
    } else {
      return date.toLocaleDateString('pt-BR', { 
        day: '2-digit', 
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }

  const handleMarkComplete = async (reminderId: string) => {
    try {
      await markAsCompleted(reminderId)
    } catch (error) {
      console.error('Erro ao marcar como concluído:', error)
    }
  }

  const handleDelete = async (reminderId: string) => {
    if (confirm('Tem certeza que deseja excluir este lembrete?')) {
      try {
        await deleteReminder(reminderId)
      } catch (error) {
        console.error('Erro ao excluir lembrete:', error)
      }
    }
  }

  if (loading) {
    return (
      <Button variant="ghost" size="sm" disabled>
        <Clock className="h-4 w-4" />
      </Button>
    )
  }

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
      >
        <Clock className="h-4 w-4" />
        {totalPending > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
          >
            {totalPending > 9 ? '9+' : totalPending}
          </Badge>
        )}
      </Button>

      {isOpen && (
        <Card className="absolute right-0 top-12 w-96 z-50 max-h-96 overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm">Lembretes</CardTitle>
                <CardDescription>
                  {totalPending} pendente{totalPending !== 1 ? 's' : ''}
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="h-8 w-8 p-0"
              >
                ×
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="p-0">
            {totalPending === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Nenhum lembrete pendente</p>
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto">
                {/* Lembretes Atrasados */}
                {overdueReminders.length > 0 && (
                  <div className="p-3 bg-red-50 dark:bg-red-900/20 border-b">
                    <div className="flex items-center space-x-2 mb-2">
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                      <span className="text-sm font-medium text-red-700 dark:text-red-300">
                        Atrasados ({overdueReminders.length})
                      </span>
                    </div>
                    {overdueReminders.map((reminder) => (
                      <ReminderItem
                        key={reminder.id}
                        reminder={reminder}
                        onComplete={handleMarkComplete}
                        onDelete={handleDelete}
                        formatDueDate={formatDueDate}
                        getReminderIcon={getReminderIcon}
                        getPriorityColor={getPriorityColor}
                        isOverdue={true}
                      />
                    ))}
                  </div>
                )}

                {/* Lembretes de Hoje */}
                {todaysReminders.length > 0 && (
                  <div className="p-3">
                    <div className="flex items-center space-x-2 mb-2">
                      <Calendar className="h-4 w-4 text-blue-500" />
                      <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                        Hoje ({todaysReminders.length})
                      </span>
                    </div>
                    {todaysReminders.map((reminder) => (
                      <ReminderItem
                        key={reminder.id}
                        reminder={reminder}
                        onComplete={handleMarkComplete}
                        onDelete={handleDelete}
                        formatDueDate={formatDueDate}
                        getReminderIcon={getReminderIcon}
                        getPriorityColor={getPriorityColor}
                        isOverdue={false}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

interface ReminderItemProps {
  reminder: Reminder
  onComplete: (id: string) => void
  onDelete: (id: string) => void
  formatDueDate: (date: string) => string
  getReminderIcon: (type: string) => React.ReactNode
  getPriorityColor: (priority: string) => string
  isOverdue: boolean
}

function ReminderItem({ 
  reminder, 
  onComplete, 
  onDelete, 
  formatDueDate, 
  getReminderIcon, 
  getPriorityColor,
  isOverdue 
}: ReminderItemProps) {
  const [showActions, setShowActions] = useState(false)

  return (
    <div className={cn(
      "p-3 rounded-lg border mb-2 transition-colors",
      isOverdue ? "border-red-200 bg-red-50 dark:bg-red-900/10" : "border-gray-200 bg-white dark:bg-gray-800"
    )}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-1">
            {getReminderIcon(reminder.type)}
            <span className="text-sm font-medium truncate">{reminder.title}</span>
            <Badge 
              variant="secondary" 
              className={cn("text-xs", getPriorityColor(reminder.priority))}
            >
              {reminder.priority}
            </Badge>
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
            {reminder.lead_name}
          </p>
          <p className="text-xs text-gray-500 mb-2">
            {formatDueDate(reminder.due_date)}
          </p>
          {reminder.description && (
            <p className="text-xs text-gray-600 dark:text-gray-300">
              {reminder.description}
            </p>
          )}
        </div>
        
        <div className="flex items-center space-x-1 ml-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onComplete(reminder.id)}
            className="h-6 w-6 p-0 text-green-600 hover:text-green-700"
          >
            <Check className="h-3 w-3" />
          </Button>
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowActions(!showActions)}
              className="h-6 w-6 p-0"
            >
              <MoreVertical className="h-3 w-3" />
            </Button>
            
            {showActions && (
              <div className="absolute right-0 top-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-10">
                <button
                  className="flex items-center w-full px-3 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => onDelete(reminder.id)}
                >
                  Excluir
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
