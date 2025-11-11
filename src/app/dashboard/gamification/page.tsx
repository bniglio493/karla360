'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Trophy, 
  Star, 
  Target, 
  Zap, 
  Crown,
  Medal,
  Award,
  Flame,
  TrendingUp,
  Users,
  Calendar,
  Clock,
  CheckCircle,
  Gift,
  Sparkles,
  Loader2
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useGamification } from '@/hooks/useGamification'
import { toast } from 'sonner'

// Icon mapping for dynamic icons
const iconMap = {
  trophy: Trophy,
  star: Star,
  target: Target,
  zap: Zap,
  crown: Crown,
  medal: Medal,
  award: Award,
  flame: Flame,
  trendingUp: TrendingUp,
  users: Users,
  calendar: Calendar,
  clock: Clock,
  checkCircle: CheckCircle,
  gift: Gift,
  sparkles: Sparkles
}

const getLevelColor = (level: number) => {
  if (level >= 20) return 'text-red-500'
  if (level >= 15) return 'text-purple-500'
  if (level >= 10) return 'text-blue-500'
  if (level >= 5) return 'text-green-500'
  return 'text-gray-500'
}

const getRankIcon = (rank: number) => {
  switch (rank) {
    case 1:
      return <Crown className="h-5 w-5 text-yellow-500" />
    case 2:
      return <Medal className="h-5 w-5 text-gray-400" />
    case 3:
      return <Award className="h-5 w-5 text-orange-500" />
    default:
      return <span className="text-sm font-bold text-gray-500">#{rank}</span>
  }
}

export default function GamificationPage() {
  const { 
    userStats, 
    badges, 
    leaderboard, 
    missions, 
    achievements, 
    loading, 
    error,
    refresh
  } = useGamification()

  const [selectedTab, setSelectedTab] = useState('overview')

  const tabs = [
    { id: 'overview', name: 'Visão Geral' },
    { id: 'badges', name: 'Badges' },
    { id: 'leaderboard', name: 'Ranking' },
    { id: 'missions', name: 'Missões' },
    { id: 'achievements', name: 'Conquistas' },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Carregando gamificação...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500 mb-4">Erro ao carregar dados: {error}</p>
        <Button onClick={refresh}>Tentar novamente</Button>
      </div>
    )
  }

  if (!userStats) {
    return (
      <div className="text-center py-8">
        <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p className="text-gray-500">Nenhum dado de gamificação encontrado</p>
        <Button onClick={refresh} className="mt-4">Atualizar</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Gamificação
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Acompanhe seu progresso e compete com sua equipe
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="secondary" className="text-sm">
            <Trophy className="h-4 w-4 mr-1" />
            Nível {userStats.level}
          </Badge>
          <Badge variant="secondary" className="text-sm">
            <Star className="h-4 w-4 mr-1" />
            #{userStats.rank} no ranking
          </Badge>
          <Button variant="outline" size="sm" onClick={refresh}>
            <Sparkles className="h-4 w-4 mr-1" />
            Atualizar
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            variant={selectedTab === tab.id ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setSelectedTab(tab.id)}
            className="flex-1"
          >
            {tab.name}
          </Button>
        ))}
      </div>

      {/* Overview Tab */}
      {selectedTab === 'overview' && (
        <div className="space-y-6">
          {/* User Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Nível Atual</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={cn("text-2xl font-bold", getLevelColor(userStats.level))}>
                  {userStats.level}
                </div>
                <p className="text-xs text-muted-foreground">
                  {userStats.xpToNext} XP para o próximo nível
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">XP Total</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userStats.totalXp.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  +{userStats.xp} XP esta semana
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ranking</CardTitle>
                <Crown className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">#{userStats.rank}</div>
                <p className="text-xs text-muted-foreground">
                  Top 10% da equipe
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sequência</CardTitle>
                <Flame className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userStats.streak} dias</div>
                <p className="text-xs text-muted-foreground">
                  Mantenha a sequência!
                </p>
              </CardContent>
            </Card>
          </div>

          {/* XP Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Progresso para o Próximo Nível</CardTitle>
              <CardDescription>
                Nível {userStats.level} → {userStats.level + 1}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{userStats.xp} XP</span>
                  <span>{userStats.xp + userStats.xpToNext} XP</span>
                </div>
                <Progress 
                  value={(userStats.xp / (userStats.xp + userStats.xpToNext)) * 100} 
                  className="h-3"
                />
                <p className="text-xs text-muted-foreground text-center">
                  {userStats.xpToNext} XP restantes para o nível {userStats.level + 1}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Recent Achievements */}
          <Card>
            <CardHeader>
              <CardTitle>Conquistas Recentes</CardTitle>
              <CardDescription>
                Suas últimas conquistas e badges
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {badges.filter(badge => badge.earned).slice(0, 3).map((badge) => {
                  const IconComponent = iconMap[badge.icon as keyof typeof iconMap] || Trophy
                  return (
                    <div key={badge.id} className="flex items-center space-x-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className={cn("p-2 rounded-full", badge.color)}>
                        <IconComponent className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium">{badge.name}</h4>
                        <p className="text-xs text-gray-500">{badge.description}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Badges Tab */}
      {selectedTab === 'badges' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {badges.map((badge) => {
            const IconComponent = iconMap[badge.icon as keyof typeof iconMap] || Trophy
            return (
              <Card key={badge.id} className={cn(
                "transition-all duration-200",
                badge.earned ? "ring-2 ring-yellow-200 dark:ring-yellow-800" : "opacity-75"
              )}>
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className={cn(
                      "p-3 rounded-full",
                      badge.earned ? badge.color : "bg-gray-300 dark:bg-gray-600"
                    )}>
                      <IconComponent className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="text-lg font-semibold">{badge.name}</h3>
                        {badge.earned && (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        )}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                        {badge.description}
                      </p>
                      {badge.earned ? (
                        <p className="text-xs text-green-600">
                          Conquistado em {badge.earnedAt ? new Date(badge.earnedAt).toLocaleDateString('pt-BR') : 'N/A'}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>Progresso</span>
                            <span>{badge.progress}%</span>
                          </div>
                          <Progress value={badge.progress} className="h-2" />
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Leaderboard Tab */}
      {selectedTab === 'leaderboard' && (
        <Card>
          <CardHeader>
            <CardTitle>Ranking da Equipe</CardTitle>
            <CardDescription>
              Top performers desta semana
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {leaderboard.map((member) => (
                <div key={member.rank} className={cn(
                  "flex items-center justify-between p-4 rounded-lg border transition-colors",
                  member.name === 'Você' 
                    ? "border-primary bg-primary/5" 
                    : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                )}>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold">
                      {member.avatar}
                    </div>
                    <div>
                      <h3 className="font-medium">{member.name}</h3>
                      <p className="text-sm text-gray-500">
                        Nível {member.level} • {member.deals} deals • {member.revenue}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="font-bold">{member.xp.toLocaleString()} XP</div>
                      <div className="text-sm text-gray-500">Total</div>
                    </div>
                    <div className="flex items-center">
                      {getRankIcon(member.rank)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Missions Tab */}
      {selectedTab === 'missions' && (
        <div className="space-y-6">
          {missions.map((mission) => (
            <Card key={mission.id} className={cn(
              "transition-all duration-200",
              mission.status === 'completed' && "ring-2 ring-green-200 dark:ring-green-800"
            )}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-semibold">{mission.title}</h3>
                      {mission.status === 'completed' && (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      )}
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                      {mission.description}
                    </p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>Progresso</span>
                        <span>{mission.progress}/{mission.target}</span>
                      </div>
                      <Progress 
                        value={(mission.progress / mission.target) * 100} 
                        className="h-2"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>{mission.deadline}</span>
                        <span className="flex items-center space-x-1">
                          <Gift className="h-3 w-3" />
                          <span>
                            {mission.reward.type === 'xp' 
                              ? `${mission.reward.amount} XP`
                              : mission.reward.name
                            }
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Achievements Tab */}
      {selectedTab === 'achievements' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {achievements.map((achievement) => {
            const IconComponent = iconMap[achievement.icon as keyof typeof iconMap] || Star
            return (
              <Card key={achievement.id} className={cn(
                "transition-all duration-200",
                achievement.earned && "ring-2 ring-yellow-200 dark:ring-yellow-800"
              )}>
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className={cn(
                      "p-3 rounded-full",
                      achievement.earned 
                        ? "bg-yellow-500" 
                        : "bg-gray-300 dark:bg-gray-600"
                    )}>
                      <IconComponent className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="text-lg font-semibold">{achievement.title}</h3>
                        {achievement.earned && (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        )}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                        {achievement.description}
                      </p>
                      {achievement.earned ? (
                        <p className="text-xs text-green-600">
                          Conquistado em {achievement.earnedAt ? new Date(achievement.earnedAt).toLocaleDateString('pt-BR') : 'N/A'}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>Progresso</span>
                            <span>{achievement.progress}%</span>
                          </div>
                          <Progress value={achievement.progress} className="h-2" />
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}