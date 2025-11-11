'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Trophy, Medal, Award, Crown, Star, TrendingUp } from 'lucide-react'
import { LeaderboardEntry } from '@/lib/supabase/gamification'
import { useState } from 'react'

interface LeaderboardProps {
  leaderboard: LeaderboardEntry[]
  loading?: boolean
  onPeriodChange?: (period: 'weekly' | 'monthly' | 'all_time') => void
}

export function LeaderboardComponent({ 
  leaderboard, 
  loading = false,
  onPeriodChange 
}: LeaderboardProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'weekly' | 'monthly' | 'all_time'>('all_time')

  const handlePeriodChange = (period: 'weekly' | 'monthly' | 'all_time') => {
    setSelectedPeriod(period)
    onPeriodChange?.(period)
  }

  const getRankIcon = (position: number) => {
    switch (position) {
      case 1: return <Crown className="h-5 w-5 text-yellow-500" />
      case 2: return <Medal className="h-5 w-5 text-gray-400" />
      case 3: return <Award className="h-5 w-5 text-amber-600" />
      default: return <Trophy className="h-4 w-4 text-gray-500" />
    }
  }

  const getRankColor = (position: number) => {
    switch (position) {
      case 1: return 'bg-yellow-50 border-yellow-200'
      case 2: return 'bg-gray-50 border-gray-200'
      case 3: return 'bg-amber-50 border-amber-200'
      default: return 'bg-white border-gray-200'
    }
  }

  const getPeriodName = (period: string) => {
    switch (period) {
      case 'weekly': return 'Semanal'
      case 'monthly': return 'Mensal'
      case 'all_time': return 'Geral'
      default: return period
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="h-6 bg-gray-200 rounded w-1/3 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4 animate-pulse">
                <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                </div>
                <div className="h-6 bg-gray-200 rounded w-16"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              <span>Leaderboard</span>
            </CardTitle>
            <CardDescription>
              Ranking dos melhores corretores
            </CardDescription>
          </div>
          <div className="flex space-x-1">
            {(['weekly', 'monthly', 'all_time'] as const).map((period) => (
              <Button
                key={period}
                variant={selectedPeriod === period ? 'default' : 'outline'}
                size="sm"
                onClick={() => handlePeriodChange(period)}
                className="text-xs"
              >
                {getPeriodName(period)}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {leaderboard.length === 0 ? (
          <div className="text-center py-8">
            <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Nenhum dado de ranking disponível</p>
          </div>
        ) : (
          <div className="space-y-3">
            {leaderboard.map((entry, index) => {
              const position = entry.rank_position || index + 1
              const isTopThree = position <= 3
              
              return (
                <div
                  key={entry.id}
                  className={`flex items-center space-x-4 p-3 rounded-lg border transition-all duration-200 hover:shadow-sm ${
                    isTopThree ? getRankColor(position) : 'bg-white border-gray-200'
                  }`}
                >
                  {/* Posição */}
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100">
                    {getRankIcon(position)}
                  </div>

                  {/* Avatar e Nome */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-bold">
                        {entry.user?.full_name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 truncate">
                          {entry.user?.full_name || 'Usuário Anônimo'}
                        </p>
                        <p className="text-sm text-gray-500 truncate">
                          {entry.user?.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Nível */}
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-900">
                      Nível {entry.current_level}
                    </p>
                    <p className="text-xs text-gray-500">Nível</p>
                  </div>

                  {/* Pontos */}
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">
                      {entry.total_points.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">Pontos</p>
                  </div>

                  {/* Badge de Posição */}
                  {isTopThree && (
                    <Badge 
                      variant={position === 1 ? 'default' : 'secondary'}
                      className="ml-2"
                    >
                      {position === 1 ? '🥇 1º' : position === 2 ? '🥈 2º' : '🥉 3º'}
                    </Badge>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Estatísticas do Ranking */}
        {leaderboard.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {leaderboard.length}
                </p>
                <p className="text-xs text-gray-500">Participantes</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {leaderboard[0]?.total_points.toLocaleString() || 0}
                </p>
                <p className="text-xs text-gray-500">Maior Pontuação</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(leaderboard.reduce((acc, entry) => acc + entry.total_points, 0) / leaderboard.length).toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">Média de Pontos</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
