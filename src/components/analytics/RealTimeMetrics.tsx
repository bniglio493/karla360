'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Users, 
  DollarSign, 
  Target,
  MessageSquare,
  Phone,
  Mail,
  Clock,
  Zap,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'

export interface MetricData {
  id: string
  label: string
  value: number
  previousValue: number
  unit: string
  trend: number
  status: 'up' | 'down' | 'stable'
  icon: React.ComponentType<any>
  color: string
  description?: string
  lastUpdated: Date
}

export interface RealTimeMetricsProps {
  metrics: MetricData[]
  refreshInterval?: number
  onRefresh?: () => void
  className?: string
}

export function RealTimeMetrics({ 
  metrics = [], 
  refreshInterval = 30000, // 30 seconds
  onRefresh,
  className 
}: RealTimeMetricsProps) {
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastRefresh, setLastRefresh] = useState(new Date())

  useEffect(() => {
    if (refreshInterval > 0) {
      const interval = setInterval(() => {
        handleRefresh()
      }, refreshInterval)

      return () => clearInterval(interval)
    }
  }, [refreshInterval])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await onRefresh?.()
    } finally {
      setIsRefreshing(false)
      setLastRefresh(new Date())
    }
  }

  const formatValue = (value: number, unit: string) => {
    if (unit === 'currency') {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        minimumFractionDigits: 0
      }).format(value)
    }
    
    if (unit === 'percentage') {
      return `${value.toFixed(1)}%`
    }
    
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`
    }
    
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}k`
    }
    
    return value.toString()
  }

  const getTrendIcon = (status: string) => {
    switch (status) {
      case 'up':
        return <TrendingUp className="h-3 w-3" />
      case 'down':
        return <TrendingDown className="h-3 w-3" />
      default:
        return <Activity className="h-3 w-3" />
    }
  }

  const getTrendColor = (status: string) => {
    switch (status) {
      case 'up':
        return 'text-green-600'
      case 'down':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'up':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'down':
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <AlertCircle className="h-4 w-4 text-yellow-500" />
    }
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Métricas em Tempo Real
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Última atualização: {lastRefresh.toLocaleTimeString('pt-BR')}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={cn("h-4 w-4 mr-2", isRefreshing && "animate-spin")} />
            Atualizar
          </Button>
          <Badge variant="outline" className="flex items-center space-x-1">
            <Zap className="h-3 w-3" />
            <span>Live</span>
          </Badge>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {metrics.map((metric) => {
          const Icon = metric.icon
          const trendPercentage = Math.abs(metric.trend)
          
          return (
            <Card 
              key={metric.id} 
              className={cn(
                "transition-all duration-200 hover:shadow-md",
                metric.status === 'up' && "border-green-200 dark:border-green-800",
                metric.status === 'down' && "border-red-200 dark:border-red-800"
              )}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className={cn("p-2 rounded-lg", metric.color)}>
                      <Icon className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-sm font-medium">
                        {metric.label}
                      </CardTitle>
                    </div>
                  </div>
                  {getStatusIcon(metric.status)}
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatValue(metric.value, metric.unit)}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className={cn(
                      "flex items-center text-xs",
                      getTrendColor(metric.status)
                    )}>
                      {getTrendIcon(metric.status)}
                      <span className="ml-1">
                        {metric.trend > 0 ? '+' : ''}{metric.trend.toFixed(1)}%
                      </span>
                    </div>
                    
                    <div className="text-xs text-gray-500">
                      vs anterior
                    </div>
                  </div>
                  
                  {metric.description && (
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {metric.description}
                    </div>
                  )}
                  
                  <div className="text-xs text-gray-400">
                    Atualizado: {metric.lastUpdated.toLocaleTimeString('pt-BR')}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Summary Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Resumo de Performance</CardTitle>
          <CardDescription>
            Visão geral das métricas mais importantes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {metrics.filter(m => m.status === 'up').length}
              </div>
              <div className="text-sm text-gray-600">Métricas Positivas</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {metrics.filter(m => m.status === 'down').length}
              </div>
              <div className="text-sm text-gray-600">Métricas Negativas</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">
                {metrics.filter(m => m.status === 'stable').length}
              </div>
              <div className="text-sm text-gray-600">Métricas Estáveis</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
