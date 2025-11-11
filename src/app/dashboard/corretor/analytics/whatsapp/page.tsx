'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft,
  MessageCircle,
  RefreshCw,
  Download
} from 'lucide-react'
import { WhatsAppMetricsDashboard } from '@/components/analytics/WhatsAppMetricsDashboard'
import { AgentPerformanceReport } from '@/components/analytics/AgentPerformanceReport'
import { SentimentAnalysis } from '@/components/analytics/SentimentAnalysis'
import { ExportReports } from '@/components/analytics/ExportReports'

export default function WhatsAppAnalyticsPage() {
  const [organizationId] = useState('test-org-id') // Para testes
  const [dateRange, setDateRange] = useState('week')

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              📱 Analytics WhatsApp
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Métricas e relatórios da integração Baileys 6.6.0
            </p>
          </div>
        </div>
        <div className="flex space-x-3">
          <Badge variant="outline" className="text-green-600 border-green-600">
            Baileys 6.6.0
          </Badge>
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Period Selector */}
      <div className="flex items-center space-x-4">
        <div className="flex space-x-2">
          {[
            { id: 'day', name: 'Hoje' },
            { id: 'week', name: 'Esta Semana' },
            { id: 'month', name: 'Este Mês' },
            { id: 'quarter', name: 'Este Trimestre' },
            { id: 'year', name: 'Este Ano' }
          ].map((period) => (
            <Button
              key={period.id}
              variant={dateRange === period.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setDateRange(period.id)}
            >
              {period.name}
            </Button>
          ))}
        </div>
      </div>

      {/* WhatsApp Metrics Dashboard */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            📊 Métricas de Mensagens
          </h2>
          <Badge variant="secondary">
            Tempo Real
          </Badge>
        </div>
        
        <WhatsAppMetricsDashboard 
          organizationId={organizationId}
          dateRange={dateRange}
        />
      </div>

      {/* Agent Performance Section */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          🤖 Performance dos Agentes IA
        </h2>
        <AgentPerformanceReport 
          organizationId={organizationId}
          dateRange={dateRange}
        />
      </div>

      {/* Sentiment Analysis Section */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          💭 Análise de Sentimentos
        </h2>
        <SentimentAnalysis 
          organizationId={organizationId}
          dateRange={dateRange}
        />
      </div>

      {/* Export Reports Section */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          📊 Exportar Relatórios
        </h2>
        <ExportReports 
          organizationId={organizationId}
        />
      </div>
    </div>
  )
}
