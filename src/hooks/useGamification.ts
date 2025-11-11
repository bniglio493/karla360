import { useState, useEffect } from 'react'

export interface UserStats {
  level: number
  xp: number
  xpToNext: number
  totalXp: number
  rank: number
  streak: number
  badges: number
  achievements: number
  organization_id: string
  user_id: string
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  color: string
  earned: boolean
  earnedAt?: string
  progress?: number
  category: 'sales' | 'marketing' | 'admin' | 'social' | 'achievement' | 'streak'
}

export interface LeaderboardEntry {
  rank: number
  name: string
  xp: number
  level: number
  deals: number
  revenue: string
  avatar: string
  user_id: string
}

export interface Mission {
  id: string
  title: string
  description: string
  progress: number
  target: number
  reward: {
    type: 'xp' | 'badge' | 'points'
    amount?: number
    name?: string
  }
  deadline: string
  status: 'active' | 'completed' | 'expired'
  category: 'daily' | 'weekly' | 'monthly' | 'special'
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  earned: boolean
  earnedAt?: string
  progress?: number
  category: 'sales' | 'marketing' | 'admin' | 'social' | 'streak' | 'special'
}

export function useGamification() {
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [badges, setBadges] = useState<Badge[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [missions, setMissions] = useState<Mission[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUserStats = async () => {
    try {
      const response = await fetch('/api/gamification/stats')
      if (!response.ok) {
        throw new Error('Failed to fetch user stats')
      }
      const data = await response.json()
      setUserStats(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  const fetchBadges = async () => {
    try {
      const response = await fetch('/api/gamification/badges')
      if (!response.ok) {
        throw new Error('Failed to fetch badges')
      }
      const data = await response.json()
      setBadges(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('/api/gamification/leaderboard')
      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard')
      }
      const data = await response.json()
      setLeaderboard(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  const fetchMissions = async () => {
    try {
      const response = await fetch('/api/gamification/missions')
      if (!response.ok) {
        throw new Error('Failed to fetch missions')
      }
      const data = await response.json()
      setMissions(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  const fetchAchievements = async () => {
    try {
      const response = await fetch('/api/gamification/achievements')
      if (!response.ok) {
        throw new Error('Failed to fetch achievements')
      }
      const data = await response.json()
      setAchievements(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  const completeMission = async (missionId: string) => {
    try {
      const response = await fetch(`/api/gamification/missions/${missionId}/complete`, {
        method: 'POST'
      })
      if (!response.ok) {
        throw new Error('Failed to complete mission')
      }
      // Refresh missions and stats
      await Promise.all([fetchMissions(), fetchUserStats()])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      throw err
    }
  }

  const claimReward = async (rewardId: string) => {
    try {
      const response = await fetch(`/api/gamification/rewards/${rewardId}/claim`, {
        method: 'POST'
      })
      if (!response.ok) {
        throw new Error('Failed to claim reward')
      }
      // Refresh stats
      await fetchUserStats()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      throw err
    }
  }

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        await Promise.all([
          fetchUserStats(),
          fetchBadges(),
          fetchLeaderboard(),
          fetchMissions(),
          fetchAchievements()
        ])
      } catch (err) {
        console.error('Error loading gamification data:', err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  return {
    userStats,
    badges,
    leaderboard,
    missions,
    achievements,
    loading,
    error,
    completeMission,
    claimReward,
    refresh: () => {
      Promise.all([
        fetchUserStats(),
        fetchBadges(),
        fetchLeaderboard(),
        fetchMissions(),
        fetchAchievements()
      ])
    }
  }
}
