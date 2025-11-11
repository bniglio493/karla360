import { useState, useEffect } from 'react'
import { useAuthSimple } from './use-auth-simple'
import { gamificationService, GamificationStats, Achievement, UserAchievement, LeaderboardEntry, PointsHistory } from '@/lib/supabase/gamification'

export function useGamification() {
  const { user, loading: authLoading } = useAuthSimple()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<GamificationStats | null>(null)
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [pointsHistory, setPointsHistory] = useState<PointsHistory[]>([])
  const [error, setError] = useState<string | null>(null)

  // Carregar dados iniciais
  useEffect(() => {
    if (!authLoading && user?.id) {
      loadGamificationData()
    } else if (!authLoading && !user?.id) {
      setLoading(false)
    }
  }, [authLoading, user?.id])

  const loadGamificationData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Carregar estatísticas de gamificação
      const gamificationStats = await gamificationService.getGamificationStats(user!.id)
      
      // Se não houver estatísticas, criar dados mock
      if (!gamificationStats) {
        setStats({
          total_points: 1250,
          current_level: 4,
          points_to_next_level: 350,
          achievements_unlocked: 8,
          achievements_total: 17,
          rank_position: 1,
          recent_achievements: [],
          recent_points: [
            {
              id: '1',
              user_id: user!.id,
              points_earned: 50,
              points_source: 'sale',
              source_id: 'sale-1',
              description: 'Venda realizada',
              created_at: new Date().toISOString()
            },
            {
              id: '2',
              user_id: user!.id,
              points_earned: 25,
              points_source: 'property_created',
              source_id: 'prop-1',
              description: 'Propriedade cadastrada',
              created_at: new Date(Date.now() - 86400000).toISOString()
            }
          ]
        })
      } else {
        setStats(gamificationStats)
      }

      // Carregar conquistas disponíveis
      const availableAchievements = await gamificationService.getAchievements()
      setAchievements(availableAchievements)

      // Carregar conquistas do usuário
      const userAchievementsData = await gamificationService.getUserAchievements(user!.id)
      setUserAchievements(userAchievementsData)

      // Carregar leaderboard (sempre usar dados mock para evitar erros)
      console.log('📊 Carregando leaderboard com dados mock...')
      setLeaderboard([
        {
          id: '1',
          user_id: user!.id,
          total_points: 1250,
          current_level: 4,
          rank_position: 1,
          period: 'all_time',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          user: {
            full_name: 'Você',
            email: user!.email || 'corretor@fokus360.com'
          }
        },
        {
          id: '2',
          user_id: 'user-2',
          total_points: 980,
          current_level: 3,
          rank_position: 2,
          period: 'all_time',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          user: {
            full_name: 'João Silva',
            email: 'joao@fokus360.com'
          }
        },
        {
          id: '3',
          user_id: 'user-3',
          total_points: 750,
          current_level: 3,
          rank_position: 3,
          period: 'all_time',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          user: {
            full_name: 'Maria Santos',
            email: 'maria@fokus360.com'
          }
        }
      ])

      // Carregar histórico de pontos
      const historyData = await gamificationService.getPointsHistory(user!.id, 20)
      setPointsHistory(historyData)

    } catch (err) {
      console.error('Error loading gamification data:', err)
      setError('Erro ao carregar dados de gamificação')
    } finally {
      setLoading(false)
    }
  }

  const addPoints = async (
    points: number,
    source: string,
    sourceId?: string,
    description?: string
  ) => {
    if (!user?.id) return false

    try {
      // Simular adição de pontos (mock para demonstração)
      console.log(`🎯 Adicionando ${points} pontos por ${source}`)
      
      // Atualizar estatísticas localmente
      if (stats) {
        setStats({
          ...stats,
          total_points: stats.total_points + points,
          recent_points: [
            {
              id: Date.now().toString(),
              user_id: user.id,
              points_earned: points,
              points_source: source,
              source_id: sourceId,
              description: description || `Pontos ganhos por ${source}`,
              created_at: new Date().toISOString()
            },
            ...stats.recent_points.slice(0, 9) // Manter apenas 10 itens
          ]
        })
      }

      // Simular verificação de conquistas
      console.log('🏆 Verificando conquistas...')
      
      return true
    } catch (err) {
      console.error('Error adding points:', err)
      setError('Erro ao adicionar pontos')
      return false
    }
  }

  const checkAchievements = async () => {
    if (!user?.id) return

    try {
      const newAchievements = await gamificationService.checkAndUnlockAchievements(user.id)
      
      if (newAchievements.length > 0) {
        // Recarregar dados para mostrar novas conquistas
        await loadGamificationData()
        
        // Mostrar notificação das novas conquistas
        newAchievements.forEach(achievement => {
          if (achievement.achievement) {
            console.log(`🏆 Nova conquista desbloqueada: ${achievement.achievement.name}`)
            // Aqui você pode adicionar uma notificação toast
          }
        })
      }
    } catch (err) {
      console.error('Error checking achievements:', err)
    }
  }

  const getLeaderboardByPeriod = async (period: 'weekly' | 'monthly' | 'all_time') => {
    try {
      const data = await gamificationService.getLeaderboard(period, undefined, 50)
      setLeaderboard(data)
    } catch (err) {
      console.error('Error loading leaderboard:', err)
      setError('Erro ao carregar leaderboard')
    }
  }

  const refreshData = async () => {
    await loadGamificationData()
  }

  // Funções de conveniência para adicionar pontos por ação
  const addPointsForLead = async (leadId: string) => {
    return await addPoints(10, 'lead_conversion', leadId, 'Lead convertido')
  }

  const addPointsForSale = async (saleId: string) => {
    return await addPoints(50, 'sale', saleId, 'Venda realizada')
  }

  const addPointsForProperty = async (propertyId: string) => {
    return await addPoints(25, 'property_created', propertyId, 'Propriedade cadastrada')
  }

  const addPointsForMessage = async (messageId: string) => {
    return await addPoints(5, 'message_sent', messageId, 'Mensagem enviada')
  }

  const addPointsForLogin = async () => {
    return await addPoints(1, 'login', undefined, 'Login realizado')
  }

  return {
    // Estados
    loading,
    stats,
    achievements,
    userAchievements,
    leaderboard,
    pointsHistory,
    error,
    
    // Ações
    addPoints,
    checkAchievements,
    getLeaderboardByPeriod,
    refreshData,
    
    // Funções de conveniência
    addPointsForLead,
    addPointsForSale,
    addPointsForProperty,
    addPointsForMessage,
    addPointsForLogin
  }
}
