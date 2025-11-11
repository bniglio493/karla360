'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  Lightbulb,
  Target,
  Calendar,
  Users,
  DollarSign,
  BarChart3,
  RefreshCw,
  Filter,
  Download,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronRight
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Insight } from '@/lib/ai/analytics-insights'

interface InsightsPanelProps {
  insights: Insight[]
  loading?: boolean
  onRefresh?: () => void
  onExport?: () => void
  className?: string
}

export function InsightsPanel({ 
  insights = [], 
  loading = false, 
  onRefresh, 
  onExport,
  className 
}: InsightsPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedType, setSelectedType] = useState<string>('all')
  const [expandedInsights, setExpandedInsights] = useState<Set<string>>(new Set())
  const [showOnlyActionable, setShowOnlyActionable] = useState(false)

  const categories = [
    { id: 'all', name: 'Todas', icon: BarChart3 },
    { id: 'conversion', name: 'Conversão', icon: Target },
    { id: 'revenue', name: 'Receita', icon: DollarSign },
    { id: 'channels', name: 'Canais', icon: Users },
    { id: 'performance', name: 'Performance', icon: TrendingUp },
    { id: 'trends', name: 'Tendências', icon: TrendingUp }
  ]

  const types = [
    { id: 'all', name: 'Todos', icon: BarChart3 },
    { id: 'opportunity', name: 'Oportunidades', icon: Lightbulb },
    { id: 'warning', name: 'Alertas', icon: AlertTriangle },
    { id: 'success', name: 'Sucessos', icon: CheckCircle },
    { id: 'recommendation', name: 'Recomendações', icon: Target }
  ]

  const filteredInsights = insights.filter(insight => {
    const categoryMatch = selectedCategory === 'all' || insight.category === selectedCategory
    const typeMatch = selectedType === 'all' || insight.type === selectedType
    const actionableMatch = !showOnlyActionable || insight.actionable
    
    return categoryMatch && typeMatch && actionableMatch
  })

  const toggleInsightExpansion = (insightId: string) => {
    const newExpanded = new Set(expandedInsights)
    if (newExpanded.has(insightId)) {
      newExpanded.delete(insightId)
    } else {
      newExpanded.add(insightId)
    }
    setExpandedInsights(newExpanded)
  }

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'opportunity':
        return <Lightbulb className="h-4 w-4 text-blue-500" />
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'recommendation':
        return <Target className="h-4 w-4 text-purple-500" />
      default:
        return <BarChart3 className="h-4 w-4 text-gray-500" />
    }
  }

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'opportunity':
        return 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20'
      case 'warning':
        return 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20'
      case 'success':
        return 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
      case 'recommendation':
        return 'border-purple-200 bg-purple-50 dark:border-purple-800 dark:bg-purple-900/20'
      default:
        return 'border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900/20'
    }
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-200'
    }
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return 'text-green-600'
    if (confidence >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Insights de IA</CardTitle>
          <CardDescription>Gerando insights automáticos...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Insights de IA</CardTitle>
              <CardDescription>
                Análises automáticas e recomendações baseadas em seus dados
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              {onRefresh && (
                <Button variant="outline" size="sm" onClick={onRefresh}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Atualizar
                </Button>
              )}
              {onExport && (
                <Button variant="outline" size="sm" onClick={onExport}>
                  <Download className="h-4 w-4 mr-2" />
                  Exportar
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Filters */}
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {categories.map(category => {
                const Icon = category.icon
                return (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedCategory(category.id)}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {category.name}
                  </Button>
                )
              })}
            </div>
            
            <div className="flex flex-wrap gap-2">
              {types.map(type => {
                const Icon = type.icon
                return (
                  <Button
                    key={type.id}
                    variant={selectedType === type.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedType(type.id)}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {type.name}
                  </Button>
                )
              })}
            </div>
            
            <div className="flex items-center space-x-4">
              <Button
                variant={showOnlyActionable ? 'default' : 'outline'}
                size="sm"
                onClick={() => setShowOnlyActionable(!showOnlyActionable)}
              >
                {showOnlyActionable ? (
                  <EyeOff className="h-4 w-4 mr-2" />
                ) : (
                  <Eye className="h-4 w-4 mr-2" />
                )}
                {showOnlyActionable ? 'Mostrar Todos' : 'Apenas Acionáveis'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Insights List */}
      <div className="space-y-4">
        {filteredInsights.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Nenhum insight encontrado
              </h3>
              <p className="text-gray-500">
                Tente ajustar os filtros ou aguarde mais dados para análise.
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredInsights.map(insight => {
            const isExpanded = expandedInsights.has(insight.id)
            
            return (
              <Card 
                key={insight.id} 
                className={cn(
                  "transition-all duration-200 hover:shadow-md",
                  getInsightColor(insight.type)
                )}
              >
                <CardHeader 
                  className="cursor-pointer"
                  onClick={() => toggleInsightExpansion(insight.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      {getInsightIcon(insight.type)}
                      <div className="flex-1">
                        <CardTitle className="text-base">{insight.title}</CardTitle>
                        <CardDescription className="mt-1">
                          {insight.description}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant="secondary" 
                        className={getImpactColor(insight.impact)}
                      >
                        {insight.impact.toUpperCase()}
                      </Badge>
                      <Badge 
                        variant="outline"
                        className={getConfidenceColor(insight.confidence)}
                      >
                        {insight.confidence}%
                      </Badge>
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </div>
                  </div>
                </CardHeader>
                
                {isExpanded && (
                  <CardContent className="pt-0">
                    <div className="space-y-4">
                      {/* Metrics */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <div className="text-2xl font-bold text-gray-900 dark:text-white">
                            {insight.metrics.current.toFixed(1)}
                          </div>
                          <div className="text-sm text-gray-500">Atual</div>
                        </div>
                        <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <div className="text-2xl font-bold text-gray-900 dark:text-white">
                            {insight.metrics.target.toFixed(1)}
                          </div>
                          <div className="text-sm text-gray-500">Meta</div>
                        </div>
                        <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
                          <div className="text-2xl font-bold text-green-600">
                            +{insight.metrics.improvement.toFixed(1)}
                          </div>
                          <div className="text-sm text-gray-500">Melhoria</div>
                        </div>
                      </div>
                      
                      {/* Recommendations */}
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                          Recomendações:
                        </h4>
                        <ul className="space-y-1">
                          {insight.recommendations.map((recommendation, index) => (
                            <li key={index} className="flex items-start space-x-2 text-sm">
                              <span className="text-blue-500 mt-1">•</span>
                              <span className="text-gray-700 dark:text-gray-300">
                                {recommendation}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {/* Footer */}
                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>{insight.timeframe}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Target className="h-4 w-4" />
                            <span>{insight.category}</span>
                          </div>
                        </div>
                        {insight.actionable && (
                          <Badge variant="outline" className="text-green-600">
                            Acionável
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                )}
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
