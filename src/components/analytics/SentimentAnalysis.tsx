'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Heart, 
  Frown, 
  Meh, 
  Smile, 
  TrendingUp, 
  TrendingDown,
  MessageCircle,
  Users,
  Calendar,
  BarChart3,
  RefreshCw,
  Download
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SentimentData {
  overall: {
    positive: number
    neutral: number
    negative: number
    total: number
  }
  trends: Array<{
    date: string
    positive: number
    neutral: number
    negative: number
  }>
  topPositive: Array<{
    message: string
    score: number
    contact: string
    timestamp: string
  }>
  topNegative: Array<{
    message: string
    score: number
    contact: string
    timestamp: string
  }>
  byAgent: Array<{
    agentId: string
    agentName: string
    positive: number
    neutral: number
    negative: number
    averageScore: number
  }>
  keywords: {
    positive: Array<{ word: string; count: number }>
    negative: Array<{ word: string; count: number }>
  }
}

interface SentimentAnalysisProps {
  organizationId?: string
  dateRange?: 'today' | 'week' | 'month' | 'year'
  className?: string
}

export function SentimentAnalysis({ 
  organizationId, 
  dateRange = 'week',
  className 
}: SentimentAnalysisProps) {
  const [sentimentData, setSentimentData] = useState<SentimentData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedDateRange, setSelectedDateRange] = useState(dateRange)

  const fetchSentimentData = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/analytics/sentiment-analysis?organizationId=${organizationId}&dateRange=${selectedDateRange}`)
      const data = await response.json()
      
      if (response.ok) {
        setSentimentData(data.sentiment)
      } else {
        console.error('Erro ao buscar análise de sentimento:', data.error)
      }
    } catch (error) {
      console.error('Erro ao buscar análise de sentimento:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSentimentData()
  }, [organizationId, selectedDateRange])

  const getSentimentIcon = (sentiment: 'positive' | 'neutral' | 'negative') => {
    switch (sentiment) {
      case 'positive':
        return <Smile className="h-5 w-5 text-green-500" />
      case 'neutral':
        return <Meh className="h-5 w-5 text-yellow-500" />
      case 'negative':
        return <Frown className="h-5 w-5 text-red-500" />
    }
  }

  const getSentimentColor = (sentiment: 'positive' | 'neutral' | 'negative') => {
    switch (sentiment) {
      case 'positive':
        return 'text-green-600 bg-green-100'
      case 'neutral':
        return 'text-yellow-600 bg-yellow-100'
      case 'negative':
        return 'text-red-600 bg-red-100'
    }
  }

  const getSentimentBadge = (score: number) => {
    if (score >= 0.7) {
      return <Badge className="bg-green-500">Muito Positivo</Badge>
    } else if (score >= 0.4) {
      return <Badge className="bg-blue-500">Positivo</Badge>
    } else if (score >= 0.1) {
      return <Badge variant="secondary">Neutro</Badge>
    } else {
      return <Badge variant="destructive">Negativo</Badge>
    }
  }

  const formatPercentage = (value: number, total: number) => {
    return ((value / total) * 100).toFixed(1)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  if (loading) {
    return (
      <div className={cn("space-y-6", className)}>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <BarChart3 className="h-8 w-8 animate-pulse mx-auto mb-4 text-blue-500" />
            <p className="text-gray-500">Analisando sentimentos...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!sentimentData) {
    return (
      <div className={cn("space-y-6", className)}>
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-gray-500">
              <Heart className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Nenhum dado de sentimento disponível</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Análise de Sentimentos</h2>
          <p className="text-gray-600">Análise do humor e satisfação dos clientes</p>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Filtro de período */}
          <div className="flex space-x-1">
            {[
              { key: 'today', label: 'Hoje' },
              { key: 'week', label: 'Semana' },
              { key: 'month', label: 'Mês' },
              { key: 'year', label: 'Ano' }
            ].map((period) => (
              <Button
                key={period.key}
                variant={selectedDateRange === period.key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedDateRange(period.key as any)}
              >
                {period.label}
              </Button>
            ))}
          </div>
          
          <Button variant="outline" size="sm" onClick={fetchSentimentData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
          
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Resumo Geral */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Positivo</p>
                <p className="text-3xl font-bold text-green-600">
                  {sentimentData.overall.positive}
                </p>
                <p className="text-sm text-gray-500">
                  {formatPercentage(sentimentData.overall.positive, sentimentData.overall.total)}%
                </p>
              </div>
              <Smile className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Neutro</p>
                <p className="text-3xl font-bold text-yellow-600">
                  {sentimentData.overall.neutral}
                </p>
                <p className="text-sm text-gray-500">
                  {formatPercentage(sentimentData.overall.neutral, sentimentData.overall.total)}%
                </p>
              </div>
              <Meh className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Negativo</p>
                <p className="text-3xl font-bold text-red-600">
                  {sentimentData.overall.negative}
                </p>
                <p className="text-sm text-gray-500">
                  {formatPercentage(sentimentData.overall.negative, sentimentData.overall.total)}%
                </p>
              </div>
              <Frown className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico de Tendências */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Tendência de Sentimentos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sentimentData.trends.slice(0, 7).map((trend, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 w-20">
                  {formatDate(trend.date)}
                </span>
                <div className="flex-1 mx-4">
                  <div className="flex h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="bg-green-500" 
                      style={{ 
                        width: `${formatPercentage(trend.positive, trend.positive + trend.neutral + trend.negative)}%` 
                      }}
                    />
                    <div 
                      className="bg-yellow-500" 
                      style={{ 
                        width: `${formatPercentage(trend.neutral, trend.positive + trend.neutral + trend.negative)}%` 
                      }}
                    />
                    <div 
                      className="bg-red-500" 
                      style={{ 
                        width: `${formatPercentage(trend.negative, trend.positive + trend.neutral + trend.negative)}%` 
                      }}
                    />
                  </div>
                </div>
                <div className="flex space-x-2 text-xs">
                  <span className="text-green-600">{trend.positive}</span>
                  <span className="text-yellow-600">{trend.neutral}</span>
                  <span className="text-red-600">{trend.negative}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Análise por Agente */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Sentimento por Agente</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sentimentData.byAgent.map((agent, index) => (
              <div key={agent.agentId} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-blue-600">
                      {index + 1}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">{agent.agentName}</p>
                    <p className="text-sm text-gray-500">
                      {agent.agentId.slice(0, 8)}...
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Score Médio</p>
                    <p className="text-lg font-bold">
                      {(agent.averageScore * 100).toFixed(0)}%
                    </p>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Badge className="bg-green-100 text-green-800">
                      {agent.positive} +
                    </Badge>
                    <Badge variant="secondary">
                      {agent.neutral} =
                    </Badge>
                    <Badge variant="destructive">
                      {agent.negative} -
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Palavras-chave */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Heart className="h-5 w-5 text-green-500 mr-2" />
              Palavras Positivas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {sentimentData.keywords.positive.slice(0, 10).map((keyword, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium">{keyword.word}</span>
                  <Badge variant="outline" className="bg-green-100 text-green-800">
                    {keyword.count}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Frown className="h-5 w-5 text-red-500 mr-2" />
              Palavras Negativas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {sentimentData.keywords.negative.slice(0, 10).map((keyword, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium">{keyword.word}</span>
                  <Badge variant="outline" className="bg-red-100 text-red-800">
                    {keyword.count}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mensagens de Destaque */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Smile className="h-5 w-5 text-green-500 mr-2" />
              Mensagens Mais Positivas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {sentimentData.topPositive.slice(0, 5).map((message, index) => (
                <div key={index} className="p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-gray-900 mb-2">
                    "{message.message.length > 100 ? 
                      `${message.message.substring(0, 100)}...` : 
                      message.message}"
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{message.contact}</span>
                    <div className="flex items-center space-x-2">
                      <span>{formatTime(message.timestamp)}</span>
                      {getSentimentBadge(message.score)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Frown className="h-5 w-5 text-red-500 mr-2" />
              Mensagens Mais Negativas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {sentimentData.topNegative.slice(0, 5).map((message, index) => (
                <div key={index} className="p-3 bg-red-50 rounded-lg">
                  <p className="text-sm text-gray-900 mb-2">
                    "{message.message.length > 100 ? 
                      `${message.message.substring(0, 100)}...` : 
                      message.message}"
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{message.contact}</span>
                    <div className="flex items-center space-x-2">
                      <span>{formatTime(message.timestamp)}</span>
                      {getSentimentBadge(message.score)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
