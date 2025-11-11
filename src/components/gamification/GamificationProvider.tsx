'use client'

import { createContext, useContext, useEffect, ReactNode } from 'react'
import { useGamification } from '@/hooks/use-gamification'
import { useAchievementNotifications } from './AchievementNotification'

interface GamificationContextType {
  // Estados
  loading: boolean
  stats: any
  achievements: any[]
  userAchievements: any[]
  leaderboard: any[]
  pointsHistory: any[]
  error: string | null
  
  // Ações
  addPoints: (points: number, source: string, sourceId?: string, description?: string) => Promise<boolean>
  checkAchievements: () => Promise<void>
  refreshData: () => Promise<void>
  
  // Funções de conveniência
  addPointsForLead: (leadId: string) => Promise<boolean>
  addPointsForSale: (saleId: string) => Promise<boolean>
  addPointsForProperty: (propertyId: string) => Promise<boolean>
  addPointsForMessage: (messageId: string) => Promise<boolean>
  addPointsForLogin: () => Promise<boolean>
  
  // Notificações
  notifications: any[]
  addNotification: (achievement: any) => void
  removeNotification: (achievementId: string) => void
  clearAllNotifications: () => void
}

const GamificationContext = createContext<GamificationContextType | undefined>(undefined)

interface GamificationProviderProps {
  children: ReactNode
}

export function GamificationProvider({ children }: GamificationProviderProps) {
  const gamification = useGamification()
  const notifications = useAchievementNotifications()

  // Verificar conquistas automaticamente quando os dados carregam
  useEffect(() => {
    if (!gamification.loading && gamification.stats) {
      gamification.checkAchievements()
    }
  }, [gamification.loading, gamification.stats])

  // Adicionar notificações quando novas conquistas são desbloqueadas
  useEffect(() => {
    if (gamification.userAchievements.length > 0) {
      // Verificar se há conquistas recentes (últimas 5 minutos)
      const recentAchievements = gamification.userAchievements.filter(achievement => {
        const unlockedAt = new Date(achievement.unlocked_at)
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)
        return unlockedAt > fiveMinutesAgo && !achievement.is_notified
      })

      recentAchievements.forEach(achievement => {
        notifications.addNotification(achievement)
      })
    }
  }, [gamification.userAchievements, notifications])

  const contextValue: GamificationContextType = {
    ...gamification,
    ...notifications
  }

  return (
    <GamificationContext.Provider value={contextValue}>
      {children}
    </GamificationContext.Provider>
  )
}

export function useGamificationContext() {
  const context = useContext(GamificationContext)
  if (context === undefined) {
    throw new Error('useGamificationContext must be used within a GamificationProvider')
  }
  return context
}

// HOC para adicionar gamificação a qualquer componente
export function withGamification<P extends object>(
  Component: React.ComponentType<P>
) {
  return function GamificationWrappedComponent(props: P) {
    return (
      <GamificationProvider>
        <Component {...props} />
      </GamificationProvider>
    )
  }
}
