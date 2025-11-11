'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Brain, 
  TrendingUp, 
  Target, 
  Users, 
  Database,
  Lightbulb,
  CheckCircle,
  AlertTriangle,
  RefreshCw
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { LeadWithDetails } from '@/hooks/use-leads'
import { autoScoreLead, ScoringResult } from '@/lib/ai/lead-scoring'

interface AIScoringPanelProps {
  lead: LeadWithDetails
  onScoreUpdate?: (newScore: number) => void
}

export function AIScoringPanel({ lead, onScoreUpdate }: AIScoringPanelProps) {
  const [scoringResult, setScoringResult] = useState<ScoringResult | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [lastAnalyzed, setLastAnalyzed] = useState<Date | null>(null)

  const analyzeLead = async () => {
    try {
      setIsAnalyzing(true)
      
      // Simular delay da análise
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const result = autoScoreLead(lead)
      setScoringResult(result)
      setLastAnalyzed(new Date())
      
      if (onScoreUpdate) {
        onScoreUpdate(result.score)
      }
    } catch (error) {
      console.error('Erro na análise do lead:', error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  useEffect(() => {
    // Analisar automaticamente quando o lead muda
    analyzeLead()
  }, [lead.id])

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Alto Potencial'
    if (score >= 60) return 'Médio Potencial'
    if (score >= 40) return 'Baixo Potencial'
    return 'Muito Baixo'
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600'
    if (confidence >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  if (isAnalyzing) {
    return (
      <Card className="p-4">
        <div className="flex items-center space-x-3">
          <RefreshCw className="h-5 w-5 animate-spin text-blue-500" />
          <div>
            <h3 className="font-semibold">Analisando Lead com IA</h3>
            <p className="text-sm text-gray-600">Processando dados e calculando score...</p>
          </div>
        </div>
      </Card>
    )
  }

  if (!scoringResult) {
    return (
      <Card className="p-4">
        <div className="text-center">
          <Brain className="h-8 w-8 mx-auto mb-2 text-gray-400" />
          <p className="text-sm text-gray-600">Análise não disponível</p>
          <Button 
            size="sm" 
            onClick={analyzeLead}
            className="mt-2"
          >
            Analisar Agora
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Score Principal */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-blue-500" />
              <span>Score de Potencial</span>
            </div>
            <Badge 
              variant="secondary" 
              className={cn("font-bold", getScoreColor(scoringResult.score))}
            >
              {scoringResult.score}
            </Badge>
          </CardTitle>
          <CardDescription>
            {getScoreLabel(scoringResult.score)} • Confiança: {scoringResult.confidence}%
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Score Atual</span>
                <span className={cn("font-medium", getScoreColor(scoringResult.score))}>
                  {scoringResult.score}/100
                </span>
              </div>
              <Progress 
                value={scoringResult.score} 
                className="h-2"
              />
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Confiança da Análise</span>
                <span className={cn("font-medium", getConfidenceColor(scoringResult.confidence))}>
                  {scoringResult.confidence}%
                </span>
              </div>
              <Progress 
                value={scoringResult.confidence} 
                className="h-2"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Breakdown por Categoria */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Análise Detalhada</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-blue-500" />
                <span className="text-sm">Engajamento</span>
              </div>
              <div className="flex items-center space-x-2">
                <Progress value={scoringResult.factors.engagement} className="w-20 h-2" />
                <span className="text-sm font-medium w-8">{scoringResult.factors.engagement}</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Target className="h-4 w-4 text-green-500" />
                <span className="text-sm">Qualificação</span>
              </div>
              <div className="flex items-center space-x-2">
                <Progress value={scoringResult.factors.qualification} className="w-20 h-2" />
                <span className="text-sm font-medium w-8">{scoringResult.factors.qualification}</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-yellow-500" />
                <span className="text-sm">Comportamento</span>
              </div>
              <div className="flex items-center space-x-2">
                <Progress value={scoringResult.factors.behavior} className="w-20 h-2" />
                <span className="text-sm font-medium w-8">{scoringResult.factors.behavior}</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Database className="h-4 w-4 text-purple-500" />
                <span className="text-sm">Dados</span>
              </div>
              <div className="flex items-center space-x-2">
                <Progress value={scoringResult.factors.data} className="w-20 h-2" />
                <span className="text-sm font-medium w-8">{scoringResult.factors.data}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recomendações */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center text-sm">
            <Lightbulb className="h-4 w-4 mr-2 text-yellow-500" />
            Recomendações da IA
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {scoringResult.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {recommendation}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Próximas Ações */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center text-sm">
            <Target className="h-4 w-4 mr-2 text-blue-500" />
            Próximas Ações Sugeridas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {scoringResult.nextActions.map((action, index) => (
              <div key={index} className="flex items-start space-x-2">
                <AlertTriangle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {action}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>
          {lastAnalyzed && `Última análise: ${lastAnalyzed.toLocaleTimeString('pt-BR')}`}
        </span>
        <Button 
          size="sm" 
          variant="outline"
          onClick={analyzeLead}
          disabled={isAnalyzing}
        >
          <RefreshCw className={cn("h-3 w-3 mr-1", isAnalyzing && "animate-spin")} />
          Reanalisar
        </Button>
      </div>
    </div>
  )
}
