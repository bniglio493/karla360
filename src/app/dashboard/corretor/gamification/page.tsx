'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Trophy, Star, Target, TrendingUp, Award, RefreshCw } from 'lucide-react'
import { useGamification } from '@/hooks/use-gamification'
import { GamificationStatsComponent } from '@/components/gamification/GamificationStats'
import { AchievementsListComponent } from '@/components/gamification/AchievementsList'
import { LeaderboardComponent } from '@/components/gamification/Leaderboard'

export default function GamificationPage() {
  const {
    loading,
    stats,
    achievements,
    userAchievements,
    leaderboard,
    pointsHistory,
    error,
    getLeaderboardByPeriod,
    refreshData,
    addPointsForLogin
  } = useGamification()

  const [activeTab, setActiveTab] = useState('overview')

  const handleRefresh = async () => {
    await refreshData()
  }

  const handleTestPoints = async () => {
    await addPointsForLogin()
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={handleRefresh} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Tentar Novamente
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Trophy className="h-8 w-8 mr-3 text-yellow-500" />
            Gamificação
          </h1>
          <p className="text-gray-600 mt-1">
            Sistema de pontos, conquistas e ranking para motivar seu desempenho
          </p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={handleRefresh} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
          <Button onClick={handleTestPoints} variant="outline" size="sm">
            <Star className="h-4 w-4 mr-2" />
            Testar Pontos
          </Button>
        </div>
      </div>

      {/* Estatísticas Principais */}
      <GamificationStatsComponent stats={stats} loading={loading} />

      {/* Tabs de Navegação */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" className="flex items-center space-x-2">
            <TrendingUp className="h-4 w-4" />
            <span>Visão Geral</span>
          </TabsTrigger>
          <TabsTrigger value="achievements" className="flex items-center space-x-2">
            <Award className="h-4 w-4" />
            <span>Conquistas</span>
          </TabsTrigger>
          <TabsTrigger value="leaderboard" className="flex items-center space-x-2">
            <Trophy className="h-4 w-4" />
            <span>Ranking</span>
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center space-x-2">
            <Target className="h-4 w-4" />
            <span>Histórico</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab: Visão Geral */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Conquistas Recentes */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Award className="h-5 w-5 text-yellow-500" />
                  <span>Conquistas Recentes</span>
                </CardTitle>
                <CardDescription>
                  Suas últimas conquistas desbloqueadas
                </CardDescription>
              </CardHeader>
              <CardContent>
                {stats?.recent_achievements && stats.recent_achievements.length > 0 ? (
                  <div className="space-y-3">
                    {stats.recent_achievements.slice(0, 5).map((achievement) => (
                      <div key={achievement.id} className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg border border-green-200">
                        <span className="text-2xl">{achievement.achievement?.icon}</span>
                        <div className="flex-1">
                          <p className="font-medium text-green-900">
                            {achievement.achievement?.name}
                          </p>
                          <p className="text-sm text-green-700">
                            +{achievement.achievement?.points_reward} pontos
                          </p>
                        </div>
                        <Badge variant="outline" className="bg-green-100 text-green-800">
                          Desbloqueado
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Award className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Nenhuma conquista recente</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Pontos Recentes */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Star className="h-5 w-5 text-blue-500" />
                  <span>Pontos Recentes</span>
                </CardTitle>
                <CardDescription>
                  Seus últimos pontos ganhos
                </CardDescription>
              </CardHeader>
              <CardContent>
                {stats?.recent_points && stats.recent_points.length > 0 ? (
                  <div className="space-y-3">
                    {stats.recent_points.slice(0, 5).map((point) => (
                      <div key={point.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div>
                          <p className="font-medium text-blue-900">
                            {point.description}
                          </p>
                          <p className="text-sm text-blue-700">
                            {new Date(point.created_at).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                        <Badge variant="outline" className="bg-blue-100 text-blue-800">
                          +{point.points_earned}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Nenhum ponto recente</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab: Conquistas */}
        <TabsContent value="achievements">
          <AchievementsListComponent 
            achievements={achievements}
            userAchievements={userAchievements}
            loading={loading}
          />
        </TabsContent>

        {/* Tab: Ranking */}
        <TabsContent value="leaderboard">
          <LeaderboardComponent 
            leaderboard={leaderboard}
            loading={loading}
            onPeriodChange={getLeaderboardByPeriod}
          />
        </TabsContent>

        {/* Tab: Histórico */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5 text-purple-500" />
                <span>Histórico de Pontos</span>
              </CardTitle>
              <CardDescription>
                Todas as suas atividades que geraram pontos
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pointsHistory && pointsHistory.length > 0 ? (
                <div className="space-y-3">
                  {pointsHistory.map((point) => (
                    <div key={point.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                          +
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {point.description}
                          </p>
                          <p className="text-sm text-gray-500">
                            {point.points_source} • {new Date(point.created_at).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-green-100 text-green-800">
                        +{point.points_earned} pontos
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Nenhum histórico de pontos disponível</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}