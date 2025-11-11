'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Bell, 
  BellOff, 
  Settings, 
  Check, 
  X, 
  Volume2, 
  VolumeX,
  Moon,
  Sun
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface NotificationSettings {
  enabled: boolean
  sound: boolean
  desktop: boolean
  mobile: boolean
  email: boolean
  quietHours: boolean
  quietStart: string
  quietEnd: string
  channels: {
    whatsapp: boolean
    instagram: boolean
    messenger: boolean
    email: boolean
  }
}

interface NotificationManagerProps {
  unreadCount: number
  onMarkAllRead?: () => void
  onClearAll?: () => void
  onSettingsChange?: (settings: NotificationSettings) => void
}

export function NotificationManager({ 
  unreadCount, 
  onMarkAllRead, 
  onClearAll,
  onSettingsChange 
}: NotificationManagerProps) {
  const [showSettings, setShowSettings] = useState(false)
  const [settings, setSettings] = useState<NotificationSettings>({
    enabled: true,
    sound: true,
    desktop: true,
    mobile: false,
    email: false,
    quietHours: false,
    quietStart: '22:00',
    quietEnd: '08:00',
    channels: {
      whatsapp: true,
      instagram: true,
      messenger: true,
      email: true
    }
  })

  // Carregar configurações do localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('notification-settings')
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings)
        setSettings(prev => ({ ...prev, ...parsed }))
      } catch (error) {
        console.error('Erro ao carregar configurações de notificação:', error)
      }
    }
  }, [])

  // Salvar configurações no localStorage
  useEffect(() => {
    localStorage.setItem('notification-settings', JSON.stringify(settings))
    onSettingsChange?.(settings)
  }, [settings, onSettingsChange])

  const handleSettingChange = (key: keyof NotificationSettings, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleChannelChange = (channel: keyof NotificationSettings['channels'], value: boolean) => {
    setSettings(prev => ({
      ...prev,
      channels: {
        ...prev.channels,
        [channel]: value
      }
    }))
  }

  const isQuietHours = () => {
    if (!settings.quietHours) return false
    
    const now = new Date()
    const currentTime = now.getHours() * 60 + now.getMinutes()
    
    const [startHour, startMin] = settings.quietStart.split(':').map(Number)
    const [endHour, endMin] = settings.quietEnd.split(':').map(Number)
    
    const startTime = startHour * 60 + startMin
    const endTime = endHour * 60 + endMin
    
    if (startTime <= endTime) {
      return currentTime >= startTime && currentTime <= endTime
    } else {
      // Horário que cruza a meia-noite
      return currentTime >= startTime || currentTime <= endTime
    }
  }

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        handleSettingChange('desktop', true)
      }
    }
  }

  return (
    <div className="flex items-center space-x-2">
      {/* Botão de notificações */}
      <div className="relative">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 hover:bg-gray-100 dark:hover:bg-gray-700"
          onClick={() => setShowSettings(!showSettings)}
        >
          <div className="relative">
            {settings.enabled ? (
              <Bell className="h-4 w-4 text-gray-600 dark:text-gray-400" />
            ) : (
              <BellOff className="h-4 w-4 text-gray-400" />
            )}
            {unreadCount > 0 && (
              <div className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              </div>
            )}
          </div>
        </Button>
      </div>

      {/* Menu de configurações */}
      {showSettings && (
        <div className="absolute right-0 top-10 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Notificações
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSettings(false)}
                className="h-6 w-6 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Configurações gerais */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Notificações ativadas
                </span>
                <Button
                  variant={settings.enabled ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleSettingChange('enabled', !settings.enabled)}
                  className="h-8"
                >
                  {settings.enabled ? 'Ativado' : 'Desativado'}
                </Button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Som
                </span>
                <Button
                  variant={settings.sound ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleSettingChange('sound', !settings.sound)}
                  className="h-8"
                >
                  {settings.sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </Button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Notificações do navegador
                </span>
                <Button
                  variant={settings.desktop ? "default" : "outline"}
                  size="sm"
                  onClick={requestNotificationPermission}
                  className="h-8"
                >
                  {settings.desktop ? 'Ativado' : 'Ativar'}
                </Button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Horário silencioso
                </span>
                <Button
                  variant={settings.quietHours ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleSettingChange('quietHours', !settings.quietHours)}
                  className="h-8"
                >
                  {settings.quietHours ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                </Button>
              </div>

              {settings.quietHours && (
                <div className="flex items-center space-x-2">
                  <input
                    type="time"
                    value={settings.quietStart}
                    onChange={(e) => handleSettingChange('quietStart', e.target.value)}
                    className="text-sm border border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                  <span className="text-sm text-gray-500">até</span>
                  <input
                    type="time"
                    value={settings.quietEnd}
                    onChange={(e) => handleSettingChange('quietEnd', e.target.value)}
                    className="text-sm border border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 my-4"></div>

            {/* Configurações por canal */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Canais
              </h4>
              
              {Object.entries(settings.channels).map(([channel, enabled]) => (
                <div key={channel} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                    {channel}
                  </span>
                  <Button
                    variant={enabled ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleChannelChange(channel as keyof NotificationSettings['channels'], !enabled)}
                    className="h-8"
                  >
                    {enabled ? 'Ativado' : 'Desativado'}
                  </Button>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 my-4"></div>

            {/* Ações */}
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onMarkAllRead}
                className="flex-1"
              >
                <Check className="h-4 w-4 mr-2" />
                Marcar como lidas
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onClearAll}
                className="flex-1"
              >
                <X className="h-4 w-4 mr-2" />
                Limpar todas
              </Button>
            </div>

            {/* Status */}
            <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600 dark:text-gray-400">
                  Status: {settings.enabled ? 'Ativado' : 'Desativado'}
                </span>
                {isQuietHours() && (
                  <Badge variant="secondary" className="text-xs">
                    <Moon className="h-3 w-3 mr-1" />
                    Silencioso
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
