'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Trophy, Star, Target, TrendingUp, Award, Zap } from 'lucide-react'
import { GamificationStats } from '@/lib/supabase/gamification'

interface GamificationStatsProps {
  stats: GamificationStats | null
  loading?: boolean
}

export function GamificationStatsComponent({ stats, loading = false }: GamificationStatsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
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

  if (!stats) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-gray-500">Nenhum dado de gamificação disponível</p>
        </CardContent>
      </Card>
    )
  }

  const progressPercentage = stats.points_to_next_level > 0 
    ? ((stats.total_points % (stats.current_level * stats.current_level * 100)) / (stats.current_level * stats.current_level * 100)) * 100
    : 100

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Pontos Totais */}
      <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-blue-800 flex items-center">
            <Zap className="h-4 w-4 mr-2" />
            Pontos Totais
          </CardTitle>
          <CardDescription className="text-blue-600">
            Seus pontos acumulados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-900">
            {stats.total_points.toLocaleString()}
          </div>
        </CardContent>
      </Card>

      {/* Nível Atual */}
      <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-purple-800 flex items-center">
            <Star className="h-4 w-4 mr-2" />
            Nível Atual
          </CardTitle>
          <CardDescription className="text-purple-600">
            Seu nível de experiência
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-purple-900">
            Nível {stats.current_level}
          </div>
          <div className="mt-2">
            <Progress value={progressPercentage} className="h-2" />
            <p className="text-xs text-purple-600 mt-1">
              {stats.points_to_next_level} pontos para o próximo nível
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Conquistas */}
      <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-green-800 flex items-center">
            <Trophy className="h-4 w-4 mr-2" />
            Conquistas
          </CardTitle>
          <CardDescription className="text-green-600">
            Badges desbloqueados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-900">
            {stats.achievements_unlocked}/{stats.achievements_total}
          </div>
          <div className="mt-2">
            <Progress 
              value={(stats.achievements_unlocked / stats.achievements_total) * 100} 
              className="h-2" 
            />
            <p className="text-xs text-green-600 mt-1">
              {Math.round((stats.achievements_unlocked / stats.achievements_total) * 100)}% completo
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Ranking */}
      <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-yellow-800 flex items-center">
            <TrendingUp className="h-4 w-4 mr-2" />
            Ranking
          </CardTitle>
          <CardDescription className="text-yellow-600">
            Sua posição global
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-yellow-900">
            #{stats.rank_position || 'N/A'}
          </div>
          {stats.rank_position && (
            <Badge variant="secondary" className="mt-2">
              <Award className="h-3 w-3 mr-1" />
              Top {stats.rank_position <= 10 ? '10' : stats.rank_position <= 50 ? '50' : '100'}
            </Badge>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
