'use client'

import { useState } from 'react'
import { useSubscription } from '@/hooks/use-subscription'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  BarChart3, 
  Download, 
  Calendar,
  Filter,
  Settings,
  Eye,
  FileText,
  TrendingUp,
  Users,
  Building2,
  DollarSign,
  Target
} from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface ReportBuilderProps {
  onGenerate: (reportConfig: any) => void
  onPreview: (reportConfig: any) => void
}

export function ReportBuilder({ onGenerate, onPreview }: ReportBuilderProps) {
  const { getSubscriptionType } = useSubscription()
  const [reportConfig, setReportConfig] = useState({
    name: '',
    description: '',
    type: 'performance',
    period: '30d',
    metrics: [] as string[],
    filters: {
      organization: '',
      group: '',
      user: '',
      dateRange: {
        start: '',
        end: ''
      }
    },
    format: 'pdf',
    includeCharts: true,
    includeDetails: true
  })

  const subscriptionType = getSubscriptionType()

  const getAvailableReportTypes = () => {
    const baseTypes = [
      { value: 'performance', label: 'Performance', icon: TrendingUp },
      { value: 'revenue', label: 'Receita', icon: DollarSign },
      { value: 'users', label: 'Usuários', icon: Users },
      { value: 'leads', label: 'Leads', icon: Target }
    ]

    if (subscriptionType === 'BROKER') {
      return [
        ...baseTypes,
        { value: 'organizations', label: 'Organizações', icon: Building2 },
        { value: 'consolidated', label: 'Consolidado', icon: BarChart3 }
      ]
    }

    if (subscriptionType === 'IMOBILIARIA') {
      return [
        ...baseTypes,
        { value: 'groups', label: 'Grupos', icon: Users }
      ]
    }

    return baseTypes
  }

  const getAvailableMetrics = () => {
    const baseMetrics = [
      'performance_score',
      'revenue',
      'leads_count',
      'conversions',
      'conversion_rate',
      'user_count',
      'active_users'
    ]

    if (subscriptionType === 'BROKER') {
      return [
        ...baseMetrics,
        'organization_count',
        'organization_performance',
        'total_revenue',
        'growth_rate'
      ]
    }

    if (subscriptionType === 'IMOBILIARIA') {
      return [
        ...baseMetrics,
        'group_performance',
        'group_revenue',
        'group_growth'
      ]
    }

    return baseMetrics
  }

  const getAvailableOrganizations = () => {
    if (subscriptionType === 'BROKER') {
      return [
        { id: 'all', name: 'Todas as Imobiliárias' },
        { id: 'imobiliaria-central', name: 'Imobiliária Central' },
        { id: 'casa-vida', name: 'Casa & Vida' },
        { id: 'prime-realty', name: 'Prime Realty' },
        { id: 'dream-homes', name: 'Dream Homes' }
      ]
    }
    return []
  }

  const getAvailableGroups = () => {
    if (subscriptionType === 'IMOBILIARIA' || subscriptionType === 'LEADERSHIP') {
      return [
        { id: 'all', name: 'Todos os Grupos' },
        { id: 'grupo-alpha', name: 'Grupo Alpha' },
        { id: 'grupo-beta', name: 'Grupo Beta' },
        { id: 'grupo-gamma', name: 'Grupo Gamma' },
        { id: 'grupo-delta', name: 'Grupo Delta' }
      ]
    }
    return []
  }

  const handleMetricToggle = (metric: string) => {
    setReportConfig(prev => ({
      ...prev,
      metrics: prev.metrics.includes(metric)
        ? prev.metrics.filter(m => m !== metric)
        : [...prev.metrics, metric]
    }))
  }

  const handleGenerate = () => {
    onGenerate(reportConfig)
  }

  const handlePreview = () => {
    onPreview(reportConfig)
  }

  const availableReportTypes = getAvailableReportTypes()
  const availableMetrics = getAvailableMetrics()
  const availableOrganizations = getAvailableOrganizations()
  const availableGroups = getAvailableGroups()

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <BarChart3 className="h-5 w-5" />
          <span>Construtor de Relatórios</span>
        </CardTitle>
        <CardDescription>
          Configure e gere relatórios personalizados para {subscriptionType}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Informações Básicas</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Nome do Relatório</label>
              <Input
                value={reportConfig.name}
                onChange={(e) => setReportConfig(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ex: Relatório de Performance Q1 2024"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Tipo de Relatório</label>
              <Select 
                value={reportConfig.type} 
                onValueChange={(value) => setReportConfig(prev => ({ ...prev, type: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  {availableReportTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center space-x-2">
                        <type.icon className="h-4 w-4" />
                        <span>{type.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Descrição</label>
            <textarea
              value={reportConfig.description}
              onChange={(e) => setReportConfig(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Descreva o objetivo e escopo do relatório..."
              className="w-full p-3 border border-gray-300 rounded-md resize-none"
              rows={3}
            />
          </div>
        </div>

        {/* Period and Filters */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Período e Filtros</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Período</label>
              <Select 
                value={reportConfig.period} 
                onValueChange={(value) => setReportConfig(prev => ({ ...prev, period: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o período" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Últimos 7 dias</SelectItem>
                  <SelectItem value="30d">Últimos 30 dias</SelectItem>
                  <SelectItem value="90d">Últimos 90 dias</SelectItem>
                  <SelectItem value="1y">Último ano</SelectItem>
                  <SelectItem value="custom">Personalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {subscriptionType === 'BROKER' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Imobiliária</label>
                <Select 
                  value={reportConfig.filters.organization} 
                  onValueChange={(value) => setReportConfig(prev => ({ 
                    ...prev, 
                    filters: { ...prev.filters, organization: value }
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a imobiliária" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableOrganizations.map((org) => (
                      <SelectItem key={org.id} value={org.id}>
                        {org.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {(subscriptionType === 'IMOBILIARIA' || subscriptionType === 'LEADERSHIP') && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Grupo</label>
                <Select 
                  value={reportConfig.filters.group} 
                  onValueChange={(value) => setReportConfig(prev => ({ 
                    ...prev, 
                    filters: { ...prev.filters, group: value }
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o grupo" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableGroups.map((group) => (
                      <SelectItem key={group.id} value={group.id}>
                        {group.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </div>

        {/* Metrics Selection */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Métricas a Incluir</h3>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {availableMetrics.map((metric) => (
              <div key={metric} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id={metric}
                  checked={reportConfig.metrics.includes(metric)}
                  onChange={() => handleMetricToggle(metric)}
                  className="rounded border-gray-300"
                />
                <label htmlFor={metric} className="text-sm text-gray-700">
                  {metric.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Output Options */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Opções de Saída</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Formato</label>
              <Select 
                value={reportConfig.format} 
                onValueChange={(value) => setReportConfig(prev => ({ ...prev, format: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o formato" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="excel">Excel</SelectItem>
                  <SelectItem value="csv">CSV</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Incluir Gráficos</label>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={reportConfig.includeCharts}
                  onChange={(e) => setReportConfig(prev => ({ ...prev, includeCharts: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <span className="text-sm text-gray-700">Sim</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-3 pt-4 border-t">
          <Button variant="outline" onClick={handlePreview}>
            <Eye className="h-4 w-4 mr-2" />
            Visualizar
          </Button>
          <Button onClick={handleGenerate}>
            <Download className="h-4 w-4 mr-2" />
            Gerar Relatório
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
