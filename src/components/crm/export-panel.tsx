'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { 
  Download, 
  FileText, 
  FileSpreadsheet, 
  File,
  Calendar,
  Filter,
  Settings
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { LeadWithDetails } from '@/hooks/use-leads'
import { ExportOptions, exportLeadsToCSV, exportLeadsToXLSX, exportLeadsToPDF, downloadFile, generateReportSummary } from '@/lib/export/crm-export'

interface ExportPanelProps {
  leads: LeadWithDetails[]
  isOpen: boolean
  onClose: () => void
}

export function ExportPanel({ leads, isOpen, onClose }: ExportPanelProps) {
  // ✅ Função auxiliar para mapear pipeline_stage (lowercase) para status (uppercase)
  const mapPipelineStageToStatus = (pipelineStage: string | null | undefined): string => {
    if (!pipelineStage) return 'NEW'
    const stage = pipelineStage.toLowerCase()
    switch (stage) {
      case 'new':
      case 'new_ai':
        return 'NEW'
      case 'qualified':
        return 'QUALIFIED'
      case 'meeting':
        return 'MEETING'
      case 'negotiation':
        return 'NEGOTIATION'
      case 'won':
        return 'WON'
      case 'lost':
        return 'LOST'
      default:
        return 'NEW'
    }
  }

  // ✅ Função auxiliar para mapear status (uppercase) para pipeline_stage (lowercase)
  const mapStatusToPipelineStage = (status: string): string => {
    switch (status) {
      case 'NEW':
        return 'new'
      case 'QUALIFIED':
        return 'qualified'
      case 'MEETING':
        return 'meeting'
      case 'NEGOTIATION':
        return 'negotiation'
      case 'WON':
        return 'won'
      case 'LOST':
        return 'lost'
      default:
        return 'new'
    }
  }

  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'csv',
    includeContacts: true,
    includeProperties: true,
    includeHistory: true,
    dateRange: {
      start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      end: new Date().toISOString().split('T')[0]
    },
    stages: ['NEW', 'QUALIFIED', 'MEETING', 'NEGOTIATION', 'WON', 'LOST']
  })

  const [isExporting, setIsExporting] = useState(false)

  const handleExport = async () => {
    try {
      setIsExporting(true)

      // ✅ Filtrar leads baseado nas opções (usar pipeline_stage em vez de status)
      const filteredLeads = leads.filter(lead => {
        // Validar data de criação
        if (!lead.created_at) return false
        
        const leadDate = new Date(lead.created_at)
        const startDate = new Date(exportOptions.dateRange.start)
        startDate.setHours(0, 0, 0, 0) // Início do dia
        const endDate = new Date(exportOptions.dateRange.end)
        endDate.setHours(23, 59, 59, 999) // Fim do dia
        
        // ✅ Mapear pipeline_stage para status para comparar com filtros
        const leadStatus = mapPipelineStageToStatus(lead.pipeline_stage)
        
        // Verificar se está no range de datas E no estágio selecionado
        const isInDateRange = leadDate >= startDate && leadDate <= endDate
        const isInSelectedStage = exportOptions.stages.includes(leadStatus)
        
        return isInDateRange && isInSelectedStage
      })

      if (filteredLeads.length === 0) {
        alert('Nenhum lead encontrado com os filtros selecionados. Verifique as datas e estágios selecionados.')
        setIsExporting(false)
        return
      }

      // Gerar arquivo baseado no formato
      let content: string | Blob
      let filename: string
      let mimeType: string

      try {
        switch (exportOptions.format) {
          case 'csv':
            content = exportLeadsToCSV(filteredLeads, exportOptions)
            filename = `leads_${new Date().toISOString().split('T')[0]}.csv`
            mimeType = 'text/csv'
            break
          case 'xlsx':
            content = exportLeadsToXLSX(filteredLeads, exportOptions) // ✅ Excel real
            filename = `leads_${new Date().toISOString().split('T')[0]}.xlsx`
            mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            break
          case 'pdf':
            content = exportLeadsToPDF(filteredLeads, exportOptions) // ✅ PDF real
            filename = `leads_${new Date().toISOString().split('T')[0]}.pdf`
            mimeType = 'application/pdf'
            break
          default:
            throw new Error('Formato não suportado')
        }

        // ✅ Validar que o conteúdo foi gerado
        if (!content) {
          throw new Error('Falha ao gerar arquivo de exportação')
        }

        downloadFile(content, filename, mimeType)
        
        // Gerar resumo do relatório
        const summary = generateReportSummary(filteredLeads)
        console.log('Resumo do relatório:', summary)
        
        alert(`Exportação concluída! ${filteredLeads.length} leads exportados com sucesso.`)
        onClose()
      } catch (formatError) {
        console.error('Erro ao gerar arquivo:', formatError)
        throw new Error(`Erro ao gerar arquivo ${exportOptions.format.toUpperCase()}: ${formatError instanceof Error ? formatError.message : 'Erro desconhecido'}`)
      }
    } catch (error) {
      console.error('Erro na exportação:', error)
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido ao exportar dados'
      alert(`Erro ao exportar dados: ${errorMessage}\n\nTente novamente ou entre em contato com o suporte se o problema persistir.`)
    } finally {
      setIsExporting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center">
                <Download className="h-5 w-5 mr-2" />
                Exportar Dados do CRM
              </CardTitle>
              <CardDescription>
                Exporte seus leads em diferentes formatos
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              ×
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Formato de Exportação */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Formato de Exportação</h3>
            <div className="grid grid-cols-3 gap-4">
              <Button
                variant={exportOptions.format === 'csv' ? 'default' : 'outline'}
                onClick={() => setExportOptions({ ...exportOptions, format: 'csv' })}
                className="flex flex-col items-center space-y-2 h-20"
              >
                <FileText className="h-6 w-6" />
                <span className="text-sm">CSV</span>
              </Button>
              <Button
                variant={exportOptions.format === 'xlsx' ? 'default' : 'outline'}
                onClick={() => setExportOptions({ ...exportOptions, format: 'xlsx' })}
                className="flex flex-col items-center space-y-2 h-20"
              >
                <FileSpreadsheet className="h-6 w-6" />
                <span className="text-sm">Excel</span>
              </Button>
              <Button
                variant={exportOptions.format === 'pdf' ? 'default' : 'outline'}
                onClick={() => setExportOptions({ ...exportOptions, format: 'pdf' })}
                className="flex flex-col items-center space-y-2 h-20"
              >
                <File className="h-6 w-6" />
                <span className="text-sm">PDF</span>
              </Button>
            </div>
          </div>

          {/* Filtros de Data */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Período</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="start-date">Data Inicial</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={exportOptions.dateRange.start}
                  onChange={(e) => setExportOptions({
                    ...exportOptions,
                    dateRange: { ...exportOptions.dateRange, start: e.target.value }
                  })}
                />
              </div>
              <div>
                <Label htmlFor="end-date">Data Final</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={exportOptions.dateRange.end}
                  onChange={(e) => setExportOptions({
                    ...exportOptions,
                    dateRange: { ...exportOptions.dateRange, end: e.target.value }
                  })}
                />
              </div>
            </div>
          </div>

          {/* Filtros de Estágio */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Estágios do Pipeline</h3>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'NEW', name: 'Novos', color: 'bg-blue-500' },
                { id: 'QUALIFIED', name: 'Qualificados', color: 'bg-green-500' },
                { id: 'MEETING', name: 'Agendados', color: 'bg-orange-500' },
                { id: 'NEGOTIATION', name: 'Negociação', color: 'bg-yellow-500' },
                { id: 'WON', name: 'Fechados', color: 'bg-purple-500' },
                { id: 'LOST', name: 'Perdidos', color: 'bg-red-500' }
              ].map((stage) => (
                <Button
                  key={stage.id}
                  variant={exportOptions.stages.includes(stage.id) ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => {
                    const newStages = exportOptions.stages.includes(stage.id)
                      ? exportOptions.stages.filter(s => s !== stage.id)
                      : [...exportOptions.stages, stage.id]
                    setExportOptions({ ...exportOptions, stages: newStages })
                  }}
                  className="flex items-center space-x-2"
                >
                  <div className={cn("w-2 h-2 rounded-full", stage.color)} />
                  <span>{stage.name}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Opções de Dados */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Dados a Incluir</h3>
            <div className="space-y-3">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={exportOptions.includeContacts}
                  onChange={(e) => setExportOptions({
                    ...exportOptions,
                    includeContacts: e.target.checked
                  })}
                  className="rounded"
                />
                <span className="text-sm">Informações de Contato</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={exportOptions.includeProperties}
                  onChange={(e) => setExportOptions({
                    ...exportOptions,
                    includeProperties: e.target.checked
                  })}
                  className="rounded"
                />
                <span className="text-sm">Dados de Propriedades</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={exportOptions.includeHistory}
                  onChange={(e) => setExportOptions({
                    ...exportOptions,
                    includeHistory: e.target.checked
                  })}
                  className="rounded"
                />
                <span className="text-sm">Histórico e Resumos IA</span>
              </label>
            </div>
          </div>

          {/* Resumo da Exportação */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Resumo da Exportação</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Total de leads:</span>
                <span className="ml-2 font-medium">
                  {leads.filter(lead => {
                    if (!lead.created_at) return false
                    const leadDate = new Date(lead.created_at)
                    const startDate = new Date(exportOptions.dateRange.start)
                    startDate.setHours(0, 0, 0, 0)
                    const endDate = new Date(exportOptions.dateRange.end)
                    endDate.setHours(23, 59, 59, 999)
                    const leadStatus = mapPipelineStageToStatus(lead.pipeline_stage)
                    return leadDate >= startDate && leadDate <= endDate && exportOptions.stages.includes(leadStatus)
                  }).length}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Formato:</span>
                <span className="ml-2 font-medium uppercase">{exportOptions.format}</span>
              </div>
            </div>
          </div>

          {/* Ações */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button 
              onClick={handleExport}
              disabled={isExporting}
              className="flex items-center space-x-2"
            >
              {isExporting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Exportando...</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Exportar</span>
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
