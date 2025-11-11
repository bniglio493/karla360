'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  BarChart3, 
  Download, 
  Calendar,
  Filter,
  Eye,
  FileText,
  TrendingUp,
  TrendingDown,
  Users,
  Building2,
  DollarSign,
  Target,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react'

interface ReportViewerProps {
  reportData: any
  reportConfig: any
  onDownload: (format: string) => void
}

export function ReportViewer({ reportData, reportConfig, onDownload }: ReportViewerProps) {
  const [selectedTab, setSelectedTab] = useState('overview')

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case 'performance_score':
        return <TrendingUp className="h-4 w-4" />
      case 'revenue':
        return <DollarSign className="h-4 w-4" />
      case 'leads_count':
        return <Target className="h-4 w-4" />
      case 'conversions':
        return <ArrowUpRight className="h-4 w-4" />
      case 'user_count':
        return <Users className="h-4 w-4" />
      case 'organization_count':
        return <Building2 className="h-4 w-4" />
      default:
        return <BarChart3 className="h-4 w-4" />
    }
  }

  const getMetricLabel = (metric: string) => {
    const labels: Record<string, string> = {
      'performance_score': 'Performance',
      'revenue': 'Receita',
      'leads_count': 'Leads',
      'conversions': 'Conversões',
      'conversion_rate': 'Taxa de Conversão',
      'user_count': 'Usuários',
      'active_users': 'Usuários Ativos',
      'organization_count': 'Organizações',
      'organization_performance': 'Performance das Organizações',
      'total_revenue': 'Receita Total',
      'growth_rate': 'Taxa de Crescimento',
      'group_performance': 'Performance dos Grupos',
      'group_revenue': 'Receita dos Grupos',
      'group_growth': 'Crescimento dos Grupos'
    }
    return labels[metric] || metric
  }

  const getMetricValue = (metric: string, value: number) => {
    switch (metric) {
      case 'revenue':
      case 'total_revenue':
      case 'group_revenue':
        return `R$ ${(value / 1000).toFixed(0)}k`
      case 'performance_score':
      case 'conversion_rate':
      case 'growth_rate':
      case 'group_performance':
      case 'organization_performance':
        return `${value}%`
      case 'leads_count':
      case 'conversions':
      case 'user_count':
      case 'active_users':
      case 'organization_count':
        return value.toLocaleString()
      default:
        return value.toString()
    }
  }

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <ArrowUpRight className="h-4 w-4 text-green-600" />
    if (trend < 0) return <ArrowDownRight className="h-4 w-4 text-red-600" />
    return <div className="h-4 w-4 bg-gray-300 rounded-full"></div>
  }

  const getTrendColor = (trend: number) => {
    if (trend > 0) return 'text-green-600'
    if (trend < 0) return 'text-red-600'
    return 'text-gray-600'
  }

  const tabs = [
    { id: 'overview', label: 'Visão Geral', icon: Eye },
    { id: 'metrics', label: 'Métricas', icon: BarChart3 },
    { id: 'charts', label: 'Gráficos', icon: TrendingUp },
    { id: 'details', label: 'Detalhes', icon: FileText }
  ]

  return (
    <div className="space-y-6">
      {/* Report Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>{reportConfig.name}</span>
              </CardTitle>
              <CardDescription>{reportConfig.description}</CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="outline">
                <Calendar className="h-3 w-3 mr-1" />
                {reportConfig.period}
              </Badge>
              <Button onClick={() => onDownload(reportConfig.format)}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedTab === tab.id
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {selectedTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {reportConfig.metrics.slice(0, 4).map((metric: string) => (
            <Card key={metric}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {getMetricLabel(metric)}
                </CardTitle>
                {getMetricIcon(metric)}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {getMetricValue(metric, reportData.metrics[metric]?.value || 0)}
                </div>
                <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                  {getTrendIcon(reportData.metrics[metric]?.trend || 0)}
                  <span className={getTrendColor(reportData.metrics[metric]?.trend || 0)}>
                    {reportData.metrics[metric]?.trend > 0 ? '+' : ''}
                    {reportData.metrics[metric]?.trend || 0}%
                  </span>
                  <span>vs período anterior</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {selectedTab === 'metrics' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Todas as Métricas</CardTitle>
              <CardDescription>
                Métricas selecionadas para este relatório
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {reportConfig.metrics.map((metric: string) => (
                  <div key={metric} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getMetricIcon(metric)}
                      <div>
                        <p className="font-medium">{getMetricLabel(metric)}</p>
                        <p className="text-sm text-gray-500">Valor atual</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">
                        {getMetricValue(metric, reportData.metrics[metric]?.value || 0)}
                      </p>
                      <div className="flex items-center space-x-1 text-sm">
                        {getTrendIcon(reportData.metrics[metric]?.trend || 0)}
                        <span className={getTrendColor(reportData.metrics[metric]?.trend || 0)}>
                          {reportData.metrics[metric]?.trend > 0 ? '+' : ''}
                          {reportData.metrics[metric]?.trend || 0}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {selectedTab === 'charts' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Gráficos de Performance</CardTitle>
              <CardDescription>
                Visualizações dos dados do relatório
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Mock chart data */}
                <div className="space-y-4">
                  <h4 className="text-lg font-medium">Evolução da Performance</h4>
                  <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Gráfico de Performance</p>
                      <p className="text-sm text-gray-400">Dados dos últimos {reportConfig.period}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-lg font-medium">Distribuição de Receita</h4>
                  <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Gráfico de Receita</p>
                      <p className="text-sm text-gray-400">Distribuição por período</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {selectedTab === 'details' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Detalhes do Relatório</CardTitle>
              <CardDescription>
                Informações detalhadas e configurações
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">Configurações</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      <p><strong>Tipo:</strong> {reportConfig.type}</p>
                      <p><strong>Período:</strong> {reportConfig.period}</p>
                      <p><strong>Formato:</strong> {reportConfig.format.toUpperCase()}</p>
                      <p><strong>Gráficos:</strong> {reportConfig.includeCharts ? 'Sim' : 'Não'}</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Filtros Aplicados</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      {reportConfig.filters.organization && (
                        <p><strong>Organização:</strong> {reportConfig.filters.organization}</p>
                      )}
                      {reportConfig.filters.group && (
                        <p><strong>Grupo:</strong> {reportConfig.filters.group}</p>
                      )}
                      <p><strong>Métricas:</strong> {reportConfig.metrics.length} selecionadas</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Métricas Incluídas</h4>
                  <div className="flex flex-wrap gap-2">
                    {reportConfig.metrics.map((metric: string) => (
                      <Badge key={metric} variant="outline">
                        {getMetricLabel(metric)}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
