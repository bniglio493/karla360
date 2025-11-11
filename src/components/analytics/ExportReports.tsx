'use client'

import React, { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Download, 
  FileText, 
  BarChart3, 
  Calendar,
  Users,
  MessageCircle,
  CheckCircle,
  Clock,
  FileSpreadsheet
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface ExportReportsProps {
  organizationId?: string
  className?: string
}

interface ExportOption {
  id: string
  name: string
  description: string
  icon: React.ReactNode
  format: 'csv' | 'pdf' | 'excel'
  estimatedTime: string
  size: string
}

const exportOptions: ExportOption[] = [
  {
    id: 'metrics',
    name: 'Métricas WhatsApp',
    description: 'Relatório completo de métricas e estatísticas',
    icon: <BarChart3 className="h-5 w-5" />,
    format: 'pdf',
    estimatedTime: '2-3 min',
    size: '~500KB'
  },
  {
    id: 'agent-performance',
    name: 'Performance dos Agentes',
    description: 'Análise detalhada de performance por agente',
    icon: <Users className="h-5 w-5" />,
    format: 'excel',
    estimatedTime: '3-5 min',
    size: '~1MB'
  },
  {
    id: 'sentiment-analysis',
    name: 'Análise de Sentimentos',
    description: 'Relatório de sentimentos e satisfação dos clientes',
    icon: <MessageCircle className="h-5 w-5" />,
    format: 'pdf',
    estimatedTime: '2-4 min',
    size: '~800KB'
  },
  {
    id: 'conversations',
    name: 'Conversas Completas',
    description: 'Exportar todas as conversas do período',
    icon: <FileText className="h-5 w-5" />,
    format: 'csv',
    estimatedTime: '5-10 min',
    size: '~2-5MB'
  },
  {
    id: 'messages-detail',
    name: 'Detalhes das Mensagens',
    description: 'Dados detalhados de cada mensagem',
    icon: <MessageCircle className="h-5 w-5" />,
    format: 'excel',
    estimatedTime: '3-7 min',
    size: '~1-3MB'
  },
  {
    id: 'custom-report',
    name: 'Relatório Personalizado',
    description: 'Criar relatório com métricas específicas',
    icon: <FileText className="h-5 w-5" />,
    format: 'pdf',
    estimatedTime: '5-15 min',
    size: '~1-2MB'
  }
]

export function ExportReports({ 
  organizationId, 
  className 
}: ExportReportsProps) {
  const [exporting, setExporting] = useState<string | null>(null)
  const [exportHistory, setExportHistory] = useState<Array<{
    id: string
    name: string
    status: 'completed' | 'processing' | 'failed'
    createdAt: Date
    downloadUrl?: string
  }>>([])

  const handleExport = async (option: ExportOption) => {
    setExporting(option.id)
    
    try {
      const response = await fetch('/api/analytics/export-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          organizationId,
          reportType: option.id,
          format: option.format
        })
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${option.name.toLowerCase().replace(/\s+/g, '-')}.${option.format}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)

        // Adicionar ao histórico
        setExportHistory(prev => [{
          id: Date.now().toString(),
          name: option.name,
          status: 'completed',
          createdAt: new Date(),
          downloadUrl: url
        }, ...prev])
      } else {
        throw new Error('Erro ao exportar relatório')
      }
    } catch (error) {
      console.error('Erro ao exportar:', error)
      setExportHistory(prev => [{
        id: Date.now().toString(),
        name: option.name,
        status: 'failed',
        createdAt: new Date()
      }, ...prev])
    } finally {
      setExporting(null)
    }
  }

  const getFormatIcon = (format: string) => {
    switch (format) {
      case 'pdf':
        return <FileText className="h-4 w-4 text-red-500" />
      case 'excel':
        return <FileSpreadsheet className="h-4 w-4 text-green-500" />
      case 'csv':
        return <FileText className="h-4 w-4 text-blue-500" />
      default:
        return <FileText className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'processing':
        return <Clock className="h-4 w-4 text-blue-500 animate-spin" />
      case 'failed':
        return <div className="h-4 w-4 rounded-full bg-red-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Exportar Relatórios</h2>
          <p className="text-gray-600">Exporte dados e métricas em diferentes formatos</p>
        </div>
      </div>

      {/* Opções de Exportação */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exportOptions.map((option) => (
          <Card key={option.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  {option.icon}
                </div>
                <div className="flex-1">
                  <CardTitle className="text-lg">{option.name}</CardTitle>
                  <p className="text-sm text-gray-600">{option.description}</p>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="pt-0">
              <div className="space-y-3">
                {/* Informações do formato */}
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    {getFormatIcon(option.format)}
                    <span className="text-gray-600">Formato:</span>
                    <Badge variant="outline" className="uppercase">
                      {option.format}
                    </Badge>
                  </div>
                </div>

                {/* Tempo e tamanho estimados */}
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Clock className="h-3 w-3" />
                    <span>{option.estimatedTime}</span>
                  </div>
                  <span>{option.size}</span>
                </div>

                {/* Botão de exportar */}
                <Button
                  onClick={() => handleExport(option)}
                  disabled={exporting === option.id}
                  className="w-full"
                  variant={exporting === option.id ? "secondary" : "default"}
                >
                  {exporting === option.id ? (
                    <>
                      <Clock className="h-4 w-4 mr-2 animate-spin" />
                      Exportando...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Exportar
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Histórico de Exportações */}
      {exportHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Histórico de Exportações</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {exportHistory.slice(0, 10).map((exportItem) => (
                <div key={exportItem.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(exportItem.status)}
                    <div>
                      <p className="font-medium">{exportItem.name}</p>
                      <p className="text-sm text-gray-500">
                        {exportItem.createdAt.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Badge 
                      variant={exportItem.status === 'completed' ? 'default' : 
                              exportItem.status === 'processing' ? 'secondary' : 'destructive'}
                    >
                      {exportItem.status === 'completed' ? 'Concluído' :
                       exportItem.status === 'processing' ? 'Processando' : 'Falhou'}
                    </Badge>
                    
                    {exportItem.status === 'completed' && exportItem.downloadUrl && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const a = document.createElement('a')
                          a.href = exportItem.downloadUrl!
                          a.download = `${exportItem.name.toLowerCase().replace(/\s+/g, '-')}.pdf`
                          a.click()
                        }}
                      >
                        <Download className="h-3 w-3 mr-1" />
                        Baixar
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Informações Adicionais */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Informações sobre Exportação</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <FileText className="h-8 w-8 text-red-500 mx-auto mb-2" />
              <h4 className="font-medium mb-1">PDF</h4>
              <p className="text-sm text-gray-600">
                Relatórios formatados e prontos para apresentação
              </p>
            </div>
            
            <div className="text-center">
              <FileSpreadsheet className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <h4 className="font-medium mb-1">Excel</h4>
              <p className="text-sm text-gray-600">
                Dados estruturados para análise e manipulação
              </p>
            </div>
            
            <div className="text-center">
              <FileText className="h-8 w-8 text-blue-500 mx-auto mb-2" />
              <h4 className="font-medium mb-1">CSV</h4>
              <p className="text-sm text-gray-600">
                Dados brutos para importação em outras ferramentas
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
