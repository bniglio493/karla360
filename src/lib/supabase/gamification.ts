import { createClient } from './client'

export interface UserPoints {
  id: string
  user_id: string
  total_points: number
  current_level: number
  points_to_next_level: number
  created_at: string
  updated_at: string
}

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  points_reward: number
  category: 'sales' | 'leads' | 'properties' | 'social' | 'milestone'
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  requirements: Record<string, any>
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface UserAchievement {
  id: string
  user_id: string
  achievement_id: string
  unlocked_at: string
  is_notified: boolean
  achievement?: Achievement
}

export interface PointsHistory {
  id: string
  user_id: string
  points_earned: number
  points_source: string
  source_id?: string
  description: string
  created_at: string
}

export interface LeaderboardEntry {
  id: string
  user_id: string
  organization_id?: string
  total_points: number
  current_level: number
  rank_position?: number
  period: 'weekly' | 'monthly' | 'all_time'
  created_at: string
  updated_at: string
  user?: {
    full_name: string
    email: string
  }
}

export interface GamificationStats {
  total_points: number
  current_level: number
  points_to_next_level: number
  achievements_unlocked: number
  achievements_total: number
  rank_position?: number
  recent_achievements: UserAchievement[]
  recent_points: PointsHistory[]
}

class GamificationService {
  private supabase = createClient()

  // =====================================================
  // USER POINTS
  // =====================================================

  async getUserPoints(userId: string): Promise<UserPoints | null> {
    try {
      const { data, error } = await this.supabase
        .from('user_points')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle()

      if (error) {
        console.error('Error fetching user points:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Error in getUserPoints:', error)
      return null
    }
  }

  async createUserPoints(userId: string): Promise<UserPoints | null> {
    try {
      const { data, error } = await this.supabase
        .from('user_points')
        .insert({
          user_id: userId,
          total_points: 0,
          current_level: 1,
          points_to_next_level: 100
        })
        .select()
        .single()

      if (error) {
        console.error('Error creating user points:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Error in createUserPoints:', error)
      return null
    }
  }

  async addPoints(
    userId: string,
    points: number,
    source: string,
    sourceId?: string,
    description?: string
  ): Promise<boolean> {
    try {
      const { error } = await this.supabase.rpc('add_user_points', {
        p_user_id: userId,
        p_points: points,
        p_source: source,
        p_source_id: sourceId,
        p_description: description
      })

      if (error) {
        console.error('Error adding points:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Error in addPoints:', error)
      return false
    }
  }

  // =====================================================
  // ACHIEVEMENTS
  // =====================================================

  async getAchievements(): Promise<Achievement[]> {
    try {
      const { data, error } = await this.supabase
        .from('achievements')
        .select('*')
        .eq('is_active', true)
        .order('points_reward', { ascending: true })

      if (error) {
        console.error('Error fetching achievements:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Error in getAchievements:', error)
      return []
    }
  }

  async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    try {
      const { data, error } = await this.supabase
        .from('user_achievements')
        .select(`
          *,
          achievement:achievements(*)
        `)
        .eq('user_id', userId)
        .order('unlocked_at', { ascending: false })

      if (error) {
        console.error('Error fetching user achievements:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Error in getUserAchievements:', error)
      return []
    }
  }

  async unlockAchievement(userId: string, achievementId: string): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('user_achievements')
        .insert({
          user_id: userId,
          achievement_id: achievementId
        })

      if (error) {
        console.error('Error unlocking achievement:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Error in unlockAchievement:', error)
      return false
    }
  }

  // =====================================================
  // POINTS HISTORY
  // =====================================================

  async getPointsHistory(userId: string, limit: number = 20): Promise<PointsHistory[]> {
    try {
      const { data, error } = await this.supabase
        .from('points_history')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) {
        console.error('Error fetching points history:', error)
        return []
      }

      return data || []
    } catch (error) {
      console.error('Error in getPointsHistory:', error)
      return []
    }
  }

  // =====================================================
  // LEADERBOARD
  // =====================================================

  async getLeaderboard(
    period: 'weekly' | 'monthly' | 'all_time' = 'all_time',
    organizationId?: string,
    limit: number = 50
  ): Promise<LeaderboardEntry[]> {
    try {
      let query = this.supabase
        .from('leaderboard')
        .select('*')
        .eq('period', period)
        .order('total_points', { ascending: false })
        .limit(limit)

      if (organizationId) {
        query = query.eq('organization_id', organizationId)
      }

      const { data, error } = await query

      if (error) {
        console.error('Error fetching leaderboard:', error)
        return []
      }

      // Buscar dados do usuário separadamente
      const leaderboardWithUsers = await Promise.all(
        (data || []).map(async (entry) => {
          try {
            const { data: userData } = await this.supabase
              .from('users')
              .select('full_name, email')
              .eq('id', entry.user_id)
              .maybeSingle()

            return {
              ...entry,
              user: userData || { full_name: 'Usuário', email: 'usuario@fokus360.com' }
            }
          } catch (userError) {
            console.warn('Error fetching user data:', userError)
            return {
              ...entry,
              user: { full_name: 'Usuário', email: 'usuario@fokus360.com' }
            }
          }
        })
      )

      return leaderboardWithUsers
    } catch (error) {
      console.error('Error in getLeaderboard:', error)
      return []
    }
  }

  async getUserRank(userId: string, period: 'weekly' | 'monthly' | 'all_time' = 'all_time'): Promise<number | null> {
    try {
      const { data, error } = await this.supabase
        .from('leaderboard')
        .select('rank_position')
        .eq('user_id', userId)
        .eq('period', period)
        .single()

      if (error) {
        console.error('Error fetching user rank:', error)
        return null
      }

      return data?.rank_position || null
    } catch (error) {
      console.error('Error in getUserRank:', error)
      return null
    }
  }

  // =====================================================
  // GAMIFICATION STATS
  // =====================================================

  async getGamificationStats(userId: string): Promise<GamificationStats | null> {
    try {
      // Buscar pontos do usuário
      const userPoints = await this.getUserPoints(userId)
      if (!userPoints) {
        return null
      }

      // Buscar conquistas do usuário
      const userAchievements = await this.getUserAchievements(userId)
      
      // Buscar total de conquistas disponíveis
      const allAchievements = await this.getAchievements()
      
      // Buscar conquistas recentes (últimas 5)
      const recentAchievements = userAchievements.slice(0, 5)
      
      // Buscar pontos recentes (últimos 10)
      const recentPoints = await this.getPointsHistory(userId, 10)
      
      // Buscar posição no ranking
      const rankPosition = await this.getUserRank(userId)

      return {
        total_points: userPoints.total_points,
        current_level: userPoints.current_level,
        points_to_next_level: userPoints.points_to_next_level,
        achievements_unlocked: userAchievements.length,
        achievements_total: allAchievements.length,
        rank_position: rankPosition,
        recent_achievements: recentAchievements,
        recent_points: recentPoints
      }
    } catch (error) {
      console.error('Error in getGamificationStats:', error)
      return null
    }
  }

  // =====================================================
  // ACHIEVEMENT CHECKING
  // =====================================================

  async checkAndUnlockAchievements(userId: string): Promise<UserAchievement[]> {
    try {
      // Buscar todas as conquistas disponíveis
      const achievements = await this.getAchievements()
      
      // Buscar conquistas já desbloqueadas
      const userAchievements = await this.getUserAchievements(userId)
      const unlockedIds = userAchievements.map(ua => ua.achievement_id)
      
      // Buscar estatísticas do usuário para verificar requisitos
      const stats = await this.getUserStats(userId)
      
      const newAchievements: UserAchievement[] = []
      
      for (const achievement of achievements) {
        // Pular se já desbloqueada
        if (unlockedIds.includes(achievement.id)) {
          continue
        }
        
        // Verificar se atende aos requisitos
        if (this.checkAchievementRequirements(achievement.requirements, stats)) {
          // Desbloquear conquista
          const unlocked = await this.unlockAchievement(userId, achievement.id)
          if (unlocked) {
            // Adicionar pontos da conquista
            await this.addPoints(
              userId,
              achievement.points_reward,
              'achievement',
              achievement.id,
              `Conquista desbloqueada: ${achievement.name}`
            )
            
            // Buscar dados da conquista desbloqueada
            const newAchievement = await this.getUserAchievements(userId)
            const latest = newAchievement.find(ua => ua.achievement_id === achievement.id)
            if (latest) {
              newAchievements.push(latest)
            }
          }
        }
      }
      
      return newAchievements
    } catch (error) {
      console.error('Error in checkAndUnlockAchievements:', error)
      return []
    }
  }

  private async getUserStats(userId: string): Promise<Record<string, any>> {
    try {
      // Buscar estatísticas do usuário para verificar conquistas
      const { data: salesData } = await this.supabase
        .from('conversions_tracking')
        .select('id')
        .eq('user_id', userId)
        .eq('status', 'converted')

      const { data: leadsData } = await this.supabase
        .from('leads')
        .select('id')
        .eq('user_id', userId)

      const { data: propertiesData } = await this.supabase
        .from('properties')
        .select('id')
        .eq('user_id', userId)

      const { data: messagesData } = await this.supabase
        .from('messages')
        .select('id')
        .eq('user_id', userId)

      return {
        sales_count: salesData?.length || 0,
        leads_count: leadsData?.length || 0,
        properties_count: propertiesData?.length || 0,
        messages_count: messagesData?.length || 0,
        login_count: 1, // Simplificado - pode ser melhorado
        consecutive_days: 1, // Simplificado - pode ser melhorado
        days_active: 1 // Simplificado - pode ser melhorado
      }
    } catch (error) {
      console.error('Error in getUserStats:', error)
      return {}
    }
  }

  private checkAchievementRequirements(requirements: Record<string, any>, stats: Record<string, any>): boolean {
    for (const [key, value] of Object.entries(requirements)) {
      if (stats[key] < value) {
        return false
      }
    }
    return true
  }
}

export const gamificationService = new GamificationService()
