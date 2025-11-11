'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Trophy, Star, Target, Award, Lock, CheckCircle } from 'lucide-react'
import { Achievement, UserAchievement } from '@/lib/supabase/gamification'

interface AchievementsListProps {
  achievements: Achievement[]
  userAchievements: UserAchievement[]
  loading?: boolean
}

export function AchievementsListComponent({ 
  achievements, 
  userAchievements, 
  loading = false 
}: AchievementsListProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const unlockedIds = userAchievements.map(ua => ua.achievement_id)
  const achievementsByCategory = achievements.reduce((acc, achievement) => {
    if (!acc[achievement.category]) {
      acc[achievement.category] = []
    }
    acc[achievement.category].push(achievement)
    return acc
  }, {} as Record<string, Achievement[]>)

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'bg-gray-100 text-gray-800 border-gray-200'
      case 'rare': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'epic': return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'legendary': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'sales': return <Trophy className="h-4 w-4" />
      case 'leads': return <Target className="h-4 w-4" />
      case 'properties': return <Star className="h-4 w-4" />
      case 'social': return <Award className="h-4 w-4" />
      case 'milestone': return <CheckCircle className="h-4 w-4" />
      default: return <Trophy className="h-4 w-4" />
    }
  }

  const getCategoryName = (category: string) => {
    switch (category) {
      case 'sales': return 'Vendas'
      case 'leads': return 'Leads'
      case 'properties': return 'Propriedades'
      case 'social': return 'Social'
      case 'milestone': return 'Marcos'
      default: return category
    }
  }

  return (
    <div className="space-y-6">
      {Object.entries(achievementsByCategory).map(([category, categoryAchievements]) => {
        const unlockedInCategory = categoryAchievements.filter(a => unlockedIds.includes(a.id)).length
        const progressPercentage = (unlockedInCategory / categoryAchievements.length) * 100

        return (
          <div key={category} className="space-y-4">
            {/* Cabeçalho da Categoria */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {getCategoryIcon(category)}
                <h3 className="text-lg font-semibold text-gray-900">
                  {getCategoryName(category)}
                </h3>
                <Badge variant="outline">
                  {unlockedInCategory}/{categoryAchievements.length}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <Progress value={progressPercentage} className="w-32 h-2" />
                <span className="text-sm text-gray-600">
                  {Math.round(progressPercentage)}%
                </span>
              </div>
            </div>

            {/* Lista de Conquistas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryAchievements.map((achievement) => {
                const isUnlocked = unlockedIds.includes(achievement.id)
                const userAchievement = userAchievements.find(ua => ua.achievement_id === achievement.id)

                return (
                  <Card 
                    key={achievement.id} 
                    className={`transition-all duration-200 ${
                      isUnlocked 
                        ? 'bg-green-50 border-green-200 hover:shadow-md' 
                        : 'bg-gray-50 border-gray-200 hover:shadow-sm'
                    }`}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-2xl">{achievement.icon}</span>
                          <div>
                            <CardTitle className="text-sm font-medium text-gray-900">
                              {achievement.name}
                            </CardTitle>
                            <CardDescription className="text-xs text-gray-600">
                              {achievement.description}
                            </CardDescription>
                          </div>
                        </div>
                        {isUnlocked ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <Lock className="h-5 w-5 text-gray-400" />
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between">
                        <Badge 
                          variant="outline" 
                          className={getRarityColor(achievement.rarity)}
                        >
                          {achievement.rarity}
                        </Badge>
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 text-yellow-500" />
                          <span className="text-sm font-medium text-gray-900">
                            +{achievement.points_reward}
                          </span>
                        </div>
                      </div>
                      
                      {isUnlocked && userAchievement && (
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <p className="text-xs text-green-600">
                            Desbloqueado em {new Date(userAchievement.unlocked_at).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
