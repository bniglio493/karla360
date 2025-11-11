'use client'

import { useState } from 'react'
import { useBrokerRedirect } from '@/hooks/use-subscription-redirect'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import dynamic from 'next/dynamic'

// Lazy load componentes pesados de reports
const ReportBuilder = dynamic(() => import('@/components/reports/report-builder').then(mod => ({ default: mod.ReportBuilder })), {
  loading: () => <div className="h-96 flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>,
  ssr: false
})

const ReportViewer = dynamic(() => import('@/components/reports/report-viewer').then(mod => ({ default: mod.ReportViewer })), {
  loading: () => <div className="h-96 flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>,
  ssr: false
})
import { 
  BarChart3, 
  Download, 
  Plus,
  FileText,
  TrendingUp,
  Building2,
  Users,
  DollarSign,
  Calendar,
  Eye,
  Settings,
  Filter
} from 'lucide-react'

export default function BrokerReportsPage() {
  const { loading } = useBrokerRedirect()
  const [showReportBuilder, setShowReportBuilder] = useState(false)
  const [showReportViewer, setShowReportViewer] = useState(false)
  const [currentReport, setCurrentReport] = useState<any>(null)
  const [selectedReport, setSelectedReport] = useState<any>(null)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Mock data - in production this would come from the database
  const reports = [
    {
      id: 1,
      name: 'Relatório de Performance Q1 2024',
      type: 'performance',
      period: '90d',
      createdAt: '2024-01-21',
      status: 'completed',
      downloads: 12,
      metrics: {
        performance_score: { value: 88, trend: 5.2 },
        revenue: { value: 2400000, trend: 15.2 },
        leads_count: { value: 1250, trend: 8.3 },
        conversions: { value: 245, trend: 12.1 },
        organization_count: { value: 12, trend: 8.3 },
        total_revenue: { value: 2400000, trend: 15.2 }
      }
    },
    {
      id: 2,
      name: 'Análise de Receita por Imobiliária',
      type: 'revenue',
      period: '30d',
      createdAt: '2024-01-20',
      status: 'completed',
      downloads: 8,
      metrics: {
        revenue: { value: 1800000, trend: 12.5 },
        organization_performance: { value: 92, trend: 3.1 },
        total_revenue: { value: 1800000, trend: 12.5 }
      }
    },
    {
      id: 3,
      name: 'Relatório de Usuários Ativos',
      type: 'users',
      period: '30d',
      createdAt: '2024-01-19',
      status: 'completed',
      downloads: 5,
      metrics: {
        user_count: { value: 245, trend: 12.5 },
        active_users: { value: 198, trend: 8.7 },
        organization_count: { value: 12, trend: 8.3 }
      }
    },
    {
      id: 4,
      name: 'Relatório Consolidado Mensal',
      type: 'consolidated',
      period: '30d',
      createdAt: '2024-01-18',
      status: 'generating',
      downloads: 0,
      metrics: {}
    }
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Concluído</Badge>
      case 'generating':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Gerando</Badge>
      case 'failed':
        return <Badge variant="destructive">Falhou</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'performance':
        return <TrendingUp className="h-4 w-4" />
      case 'revenue':
        return <DollarSign className="h-4 w-4" />
      case 'users':
        return <Users className="h-4 w-4" />
      case 'consolidated':
        return <Building2 className="h-4 w-4" />
      default:
        return <BarChart3 className="h-4 w-4" />
    }
  }

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'performance': 'Performance',
      'revenue': 'Receita',
      'users': 'Usuários',
      'consolidated': 'Consolidado'
    }
    return labels[type] || type
  }

  const handleCreateReport = () => {
    setShowReportBuilder(true)
  }

  const handleGenerateReport = (reportConfig: any) => {
    console.log('Generating report:', reportConfig)
    setCurrentReport(reportConfig)
    setShowReportBuilder(false)
    setShowReportViewer(true)
  }

  const handlePreviewReport = (reportConfig: any) => {
    console.log('Previewing report:', reportConfig)
    setCurrentReport(reportConfig)
    setShowReportBuilder(false)
    setShowReportViewer(true)
  }

  const handleViewReport = (report: any) => {
    setSelectedReport(report)
    setShowReportViewer(true)
  }

  const handleDownloadReport = (format: string) => {
    console.log('Downloading report in format:', format)
    // Here you would implement the actual download logic
  }

  if (showReportBuilder) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Criar Relatório</h1>
            <p className="text-gray-600">Configure um novo relatório personalizado</p>
          </div>
          <Button variant="outline" onClick={() => setShowReportBuilder(false)}>
            Voltar
          </Button>
        </div>
        <ReportBuilder
          onGenerate={handleGenerateReport}
          onPreview={handlePreviewReport}
        />
      </div>
    )
  }

  if (showReportViewer) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {selectedReport ? selectedReport.name : 'Visualizar Relatório'}
            </h1>
            <p className="text-gray-600">
              {selectedReport ? 'Relatório gerado' : 'Relatório em visualização'}
            </p>
          </div>
          <Button variant="outline" onClick={() => setShowReportViewer(false)}>
            Voltar
          </Button>
        </div>
        <ReportViewer
          reportData={selectedReport || currentReport}
          reportConfig={selectedReport || currentReport}
          onDownload={handleDownloadReport}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600">Gerencie e visualize relatórios consolidados</p>
        </div>
        <Button onClick={handleCreateReport}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Relatório
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Relatórios</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reports.length}</div>
            <p className="text-xs text-muted-foreground">
              {reports.filter(r => r.status === 'completed').length} concluídos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Downloads</CardTitle>
            <Download className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {reports.reduce((sum, report) => sum + report.downloads, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Este mês
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance Média</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">88%</div>
            <p className="text-xs text-muted-foreground">
              +5% vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 2.4M</div>
            <p className="text-xs text-muted-foreground">
              +15% vs mês anterior
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Reports */}
      <Card>
        <CardHeader>
          <CardTitle>Relatórios Recentes</CardTitle>
          <CardDescription>
            Seus relatórios mais recentes e em andamento
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reports.map((report) => (
              <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                    {getTypeIcon(report.type)}
                  </div>
                  <div>
                    <p className="font-medium">{report.name}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>{getTypeLabel(report.type)}</span>
                      <span>•</span>
                      <span>{report.period}</span>
                      <span>•</span>
                      <span>{report.createdAt}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-sm font-medium">{report.downloads} downloads</p>
                    <p className="text-xs text-gray-500">Último acesso</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getStatusBadge(report.status)}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewReport(report)}
                      disabled={report.status !== 'completed'}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Ver
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
          <CardDescription>
            Crie relatórios comuns rapidamente
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
              <TrendingUp className="h-6 w-6" />
              <span>Relatório de Performance</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
              <DollarSign className="h-6 w-6" />
              <span>Relatório de Receita</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
              <Building2 className="h-6 w-6" />
              <span>Relatório Consolidado</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
