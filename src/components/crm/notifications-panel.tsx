'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Bell, 
  X, 
  Check, 
  Trash2,
  Clock,
  Target,
  TrendingUp,
  CheckCircle,
  XCircle,
  Plus
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRealtimeLeads } from '@/hooks/use-realtime-leads'

export function NotificationsPanel() {
  const [isOpen, setIsOpen] = useState(false)
  const [panelPosition, setPanelPosition] = useState({ top: 0, right: 0 })
  const panelRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  
  // ✅ Usar hook real para notificações
  const { 
    notifications, 
    markNotificationAsRead, 
    markAllAsRead, 
    clearNotifications, 
    unreadCount 
  } = useRealtimeLeads()

  // ✅ Calcular posição do painel baseado na posição do botão
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      setPanelPosition({
        top: rect.bottom + 8, // 8px abaixo do botão
        right: window.innerWidth - rect.right // Alinhar à direita do botão
      })
    }
  }, [isOpen])

  // ✅ Fechar ao clicar fora do painel
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isOpen &&
        panelRef.current &&
        buttonRef.current &&
        !panelRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [isOpen])

  // ✅ Funções auxiliares definidas ANTES de serem usadas
  const getNotificationTitle = (type: string) => {
    switch (type) {
      case 'lead_created':
        return 'Novo lead criado'
      case 'lead_updated':
        return 'Lead atualizado'
      case 'lead_moved':
        return 'Lead movido'
      case 'lead_won':
        return 'Lead fechado'
      case 'lead_lost':
        return 'Lead perdido'
      default:
        return 'Notificação'
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'lead_created':
        return <Plus className="h-4 w-4 text-blue-500" />
      case 'lead_updated':
        return <Target className="h-4 w-4 text-yellow-500" />
      case 'lead_moved':
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'lead_won':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'lead_lost':
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return <Bell className="h-4 w-4 text-gray-500" />
    }
  }

  // ✅ Converter notificações do hook para o formato do componente
  const formattedNotifications = notifications.map(notif => ({
    id: notif.id,
    type: notif.type,
    title: getNotificationTitle(notif.type),
    message: notif.message,
    timestamp: notif.timestamp instanceof Date ? notif.timestamp.toISOString() : notif.timestamp,
    read: notif.read
  }))

  const formatTimeAgo = (timestamp: Date | string) => {
    // ✅ Garantir que timestamp seja sempre um Date object
    const date = timestamp instanceof Date ? timestamp : new Date(timestamp)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 1) return 'agora'
    if (diffInMinutes < 60) return `${diffInMinutes}m atrás`
    
    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) return `${diffInHours}h atrás`
    
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays}d atrás`
  }

  return (
    <div className="relative">
      <Button
        ref={buttonRef}
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation()
          setIsOpen(!isOpen)
        }}
        className="relative"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </Badge>
        )}
      </Button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-[99]"
            onClick={() => setIsOpen(false)}
          />
          {/* Panel */}
          <Card 
            ref={panelRef}
            className="fixed w-80 z-[100] max-h-96 overflow-hidden shadow-lg"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: `${panelPosition.top}px`,
              right: `${panelPosition.right}px`,
              zIndex: 9999,
              maxWidth: 'calc(100vw - 1rem)' // Garantir que não ultrapasse a tela
            }}
          >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm">Notificações</CardTitle>
                <CardDescription>
                  {formattedNotifications.length} notificação{formattedNotifications.length !== 1 ? 'ões' : ''}
                </CardDescription>
              </div>
              <div className="flex space-x-1">
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={markAllAsRead}
                    className="h-8 w-8 p-0"
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearNotifications}
                  className="h-8 w-8 p-0"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="h-8 w-8 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="p-0">
            {formattedNotifications.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Nenhuma notificação</p>
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto">
                {formattedNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={cn(
                      "p-3 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors",
                      !notification.read && "bg-blue-50 dark:bg-blue-900/20"
                    )}
                    onClick={() => markNotificationAsRead(notification.id)}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 mt-0.5">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {notification.message}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs text-gray-500">
                            {formatTimeAgo(notification.timestamp)}
                          </span>
                          {!notification.read && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        </>
      )}
    </div>
  )
}
