'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Download, 
  FileText, 
  FileSpreadsheet, 
  File, 
  Settings,
  Check,
  X,
  Loader2,
  Calendar,
  BarChart3,
  Lightbulb,
  Database
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { exportReport, ReportData, ExportOptions, generateSampleReportData } from '@/lib/reports/export-utils'

interface ReportExporterProps {
  data?: ReportData
  onExport?: (options: ExportOptions) => void
  className?: string
}

export function ReportExporter({ 
  data,
  onExport,
  className 
}: ReportExporterProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [selectedFormat, setSelectedFormat] = useState<'pdf' | 'excel' | 'csv'>('pdf')
  const [includeCharts, setIncludeCharts] = useState(true)
  const [includeInsights, setIncludeInsights] = useState(true)
  const [includeRawData, setIncludeRawData] = useState(false)
  const [customFilename, setCustomFilename] = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)

  const formats = [
    { 
      id: 'pdf' as const, 
      name: 'PDF', 
      icon: FileText, 
      description: 'Relatório visual com gráficos',
      color: 'bg-red-500'
    },
    { 
      id: 'excel' as const, 
      name: 'Excel', 
      icon: FileSpreadsheet, 
      description: 'Planilha com múltiplas abas',
      color: 'bg-green-500'
    },
    { 
      id: 'csv' as const, 
      name: 'CSV', 
      icon: File, 
      description: 'Dados brutos para análise',
      color: 'bg-blue-500'
    }
  ]

  const handleExport = async () => {
    setIsExporting(true)
    
    try {
      const reportData = data || generateSampleReportData()
      const options: ExportOptions = {
        format: selectedFormat,
        includeCharts,
        includeInsights,
        includeRawData,
        filename: customFilename || undefined
      }

      // Simular delay para UX
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      exportReport(reportData, options)
      onExport?.(options)
      
    } catch (error) {
      console.error('Erro ao exportar relatório:', error)
    } finally {
      setIsExporting(false)
    }
  }

  const getFormatIcon = (format: string) => {
    const formatInfo = formats.find(f => f.id === format)
    if (!formatInfo) return File
    
    const Icon = formatInfo.icon
    return <Icon className="h-4 w-4" />
  }

  const getFormatColor = (format: string) => {
    const formatInfo = formats.find(f => f.id === format)
    return formatInfo?.color || 'bg-gray-500'
  }

  return (
    <Card className={cn("w-full max-w-2xl mx-auto", className)}>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Download className="h-5 w-5" />
          <span>Exportar Relatório</span>
        </CardTitle>
        <CardDescription>
          Gere relatórios em PDF, Excel ou CSV com seus dados de analytics
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Format Selection */}
        <div>
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
            Formato do Relatório
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {formats.map(format => {
              const Icon = format.icon
              const isSelected = selectedFormat === format.id
              
              return (
                <div
                  key={format.id}
                  className={cn(
                    "p-4 border rounded-lg cursor-pointer transition-all",
                    isSelected 
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" 
                      : "border-gray-200 hover:border-gray-300"
                  )}
                  onClick={() => setSelectedFormat(format.id)}
                >
                  <div className="flex items-center space-x-3">
                    <div className={cn("p-2 rounded-lg text-white", format.color)}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{format.name}</div>
                      <div className="text-xs text-gray-500">{format.description}</div>
                    </div>
                    {isSelected && (
                      <Check className="h-4 w-4 text-blue-500" />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Content Options */}
        <div>
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
            Conteúdo do Relatório
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4 text-gray-500" />
                <span className="text-sm">Incluir Gráficos</span>
              </div>
              <Button
                variant={includeCharts ? "default" : "outline"}
                size="sm"
                onClick={() => setIncludeCharts(!includeCharts)}
              >
                {includeCharts ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              </Button>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Lightbulb className="h-4 w-4 text-gray-500" />
                <span className="text-sm">Incluir Insights de IA</span>
              </div>
              <Button
                variant={includeInsights ? "default" : "outline"}
                size="sm"
                onClick={() => setIncludeInsights(!includeInsights)}
              >
                {includeInsights ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              </Button>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Database className="h-4 w-4 text-gray-500" />
                <span className="text-sm">Incluir Dados Brutos</span>
              </div>
              <Button
                variant={includeRawData ? "default" : "outline"}
                size="sm"
                onClick={() => setIncludeRawData(!includeRawData)}
              >
                {includeRawData ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Advanced Options */}
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center space-x-2"
          >
            <Settings className="h-4 w-4" />
            <span>Opções Avançadas</span>
          </Button>
          
          {showAdvanced && (
            <div className="mt-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nome do Arquivo (opcional)
                </label>
                <input
                  type="text"
                  value={customFilename}
                  onChange={(e) => setCustomFilename(e.target.value)}
                  placeholder="relatorio-analytics"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
          )}
        </div>

        {/* Preview */}
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
            Preview do Relatório
          </h4>
          <div className="text-sm text-blue-700 dark:text-blue-200 space-y-1">
            <div className="flex items-center space-x-2">
              {getFormatIcon(selectedFormat)}
              <span>Formato: {selectedFormat.toUpperCase()}</span>
            </div>
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span>Gráficos: {includeCharts ? 'Incluídos' : 'Não incluídos'}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Lightbulb className="h-4 w-4" />
              <span>Insights: {includeInsights ? 'Incluídos' : 'Não incluídos'}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Database className="h-4 w-4" />
              <span>Dados brutos: {includeRawData ? 'Incluídos' : 'Não incluídos'}</span>
            </div>
          </div>
        </div>

        {/* Export Button */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="text-sm text-gray-500">
            {customFilename ? `Arquivo: ${customFilename}.${selectedFormat}` : `Arquivo: relatorio.${selectedFormat}`}
          </div>
          <Button
            onClick={handleExport}
            disabled={isExporting}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isExporting ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            {isExporting ? 'Exportando...' : 'Exportar Relatório'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
