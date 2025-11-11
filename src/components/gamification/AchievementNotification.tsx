'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { X, Trophy, Star } from 'lucide-react'
import { UserAchievement } from '@/lib/supabase/gamification'

interface AchievementNotificationProps {
  achievement: UserAchievement
  onClose: () => void
  autoClose?: boolean
  duration?: number
}

export function AchievementNotification({ 
  achievement, 
  onClose, 
  autoClose = true,
  duration = 5000 
}: AchievementNotificationProps) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(() => {
        setIsVisible(false)
        setTimeout(onClose, 300) // Aguarda animação de saída
      }, duration)

      return () => clearTimeout(timer)
    }
  }, [autoClose, duration, onClose])

  const handleClose = () => {
    setIsVisible(false)
    setTimeout(onClose, 300)
  }

  if (!achievement.achievement) return null

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'bg-gray-100 text-gray-800 border-gray-200'
      case 'rare': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'epic': return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'legendary': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <div className={`fixed top-4 right-4 z-50 transition-all duration-300 ${
      isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
    }`}>
      <Card className="w-80 bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200 shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            {/* Ícone da Conquista */}
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 flex items-center justify-center text-2xl">
                {achievement.achievement.icon}
              </div>
            </div>

            {/* Conteúdo */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Trophy className="h-4 w-4 text-yellow-600" />
                  <span className="text-sm font-semibold text-yellow-800">
                    Nova Conquista!
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClose}
                  className="h-6 w-6 p-0 hover:bg-yellow-100"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>

              <h3 className="font-bold text-gray-900 mb-1">
                {achievement.achievement.name}
              </h3>
              
              <p className="text-sm text-gray-700 mb-2">
                {achievement.achievement.description}
              </p>

              <div className="flex items-center justify-between">
                <Badge 
                  variant="outline" 
                  className={getRarityColor(achievement.achievement.rarity)}
                >
                  {achievement.achievement.rarity}
                </Badge>
                
                <div className="flex items-center space-x-1">
                  <Star className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm font-bold text-yellow-700">
                    +{achievement.achievement.points_reward} pontos
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Hook para gerenciar notificações de conquistas
export function useAchievementNotifications() {
  const [notifications, setNotifications] = useState<UserAchievement[]>([])

  const addNotification = (achievement: UserAchievement) => {
    setNotifications(prev => [...prev, achievement])
  }

  const removeNotification = (achievementId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== achievementId))
  }

  const clearAllNotifications = () => {
    setNotifications([])
  }

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAllNotifications
  }
}
