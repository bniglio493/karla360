import { LeadWithDetails } from '@/hooks/use-leads'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
// ✅ Importar jspdf-autotable corretamente para jsPDF 3.x
// jspdf-autotable 5.x exporta autoTable como função que pode ser chamada diretamente
import { autoTable } from 'jspdf-autotable'

export interface ExportOptions {
  format: 'csv' | 'xlsx' | 'pdf'
  includeContacts: boolean
  includeProperties: boolean
  includeHistory: boolean
  dateRange: {
    start: string
    end: string
  }
  stages: string[]
}

// ✅ Função auxiliar para mapear pipeline_stage para status (para exportação)
function mapPipelineStageToStatusForExport(pipelineStage: string | null | undefined): string {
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

// Função auxiliar para preparar dados dos leads
function prepareLeadData(leads: LeadWithDetails[], options: ExportOptions): any[][] {
  const rows: any[][] = []
  
  leads.forEach(lead => {
    try {
      // ✅ Mapear pipeline_stage para status para exportação
      const status = mapPipelineStageToStatusForExport(lead.pipeline_stage)
      
      const row: any[] = [
        lead.id || '',
        lead.contact?.name || lead.full_name || '',
        lead.contact?.email || lead.email || '',
        lead.contact?.phone || lead.phone_whatsapp || '',
        lead.lead_source || lead.source || '',
        status, // ✅ Usar status mapeado em vez de lead.status
        lead.lead_score ?? lead.score ?? 0,
        lead.intent || 'UNKNOWN',
        lead.created_at ? new Date(lead.created_at).toLocaleDateString('pt-BR') : '',
        lead.updated_at ? new Date(lead.updated_at).toLocaleDateString('pt-BR') : ''
      ]

      if (options.includeContacts) {
        row.push(
          lead.contact?.organization_id || '',
          Array.isArray(lead.contact?.tags) ? lead.contact.tags.join('; ') : ''
        )
      }

      if (options.includeProperties) {
        row.push(
          lead.property?.title || lead.property?.name || '',
          lead.property?.price || lead.property?.sale_price || 0,
          lead.property?.type || lead.property?.property_type || lead.property_type || ''
        )
      }

      if (options.includeHistory) {
        // ✅ Tratar ai_insights como objeto ou string
        let aiInsightsStr = ''
        if (lead.ai_insights) {
          if (typeof lead.ai_insights === 'string') {
            aiInsightsStr = lead.ai_insights
          } else {
            try {
              aiInsightsStr = JSON.stringify(lead.ai_insights)
            } catch {
              aiInsightsStr = String(lead.ai_insights)
            }
          }
        }
        
        row.push(
          lead.ai_summary || '',
          aiInsightsStr
        )
      }

      rows.push(row)
    } catch (error) {
      // ✅ Log erro mas continua processando outros leads
      console.error('Erro ao processar lead para exportação:', lead.id, error)
    }
  })

  return rows
}

// Função auxiliar para obter cabeçalhos
function getHeaders(options: ExportOptions): string[] {
  const headers = [
    'ID',
    'Nome',
    'Email',
    'Telefone',
    'Origem',
    'Status',
    'Score',
    'Intenção',
    'Data Criação',
    'Última Atualização'
  ]

  if (options.includeContacts) {
    headers.push('Organização', 'Tags')
  }

  if (options.includeProperties) {
    headers.push('Propriedade', 'Valor', 'Tipo Propriedade')
  }

  if (options.includeHistory) {
    headers.push('Resumo IA', 'Insights IA')
  }

  return headers
}

export function exportLeadsToCSV(leads: LeadWithDetails[], options: ExportOptions): string {
  const headers = getHeaders(options)
  const rows = prepareLeadData(leads, options)

  const csvContent = [
    headers.join(','),
    ...rows.map(row => 
      row.map(cell => {
        // Escapar aspas e vírgulas
        const cellStr = String(cell || '')
        if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
          return `"${cellStr.replace(/"/g, '""')}"`
        }
        return cellStr
      }).join(',')
    )
  ].join('\n')

  return csvContent
}

export function exportLeadsToXLSX(leads: LeadWithDetails[], options: ExportOptions): Blob {
  const headers = getHeaders(options)
  const rows = prepareLeadData(leads, options)

  // Criar workbook
  const wb = XLSX.utils.book_new()
  
  // Preparar dados para a planilha
  const wsData = [headers, ...rows]
  const ws = XLSX.utils.aoa_to_sheet(wsData)

  // Ajustar largura das colunas
  const colWidths = headers.map((_, colIndex) => {
    const maxLength = Math.max(
      headers[colIndex].length,
      ...rows.map(row => String(row[colIndex] || '').length)
    )
    return { wch: Math.min(maxLength + 2, 50) } // Máximo de 50 caracteres
  })
  ws['!cols'] = colWidths

  // Adicionar planilha ao workbook
  XLSX.utils.book_append_sheet(wb, ws, 'Leads')

  // Gerar arquivo Excel
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  return new Blob([excelBuffer], { 
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
  })
}

export function exportLeadsToPDF(leads: LeadWithDetails[], options: ExportOptions): Blob {
  const headers = getHeaders(options)
  const rows = prepareLeadData(leads, options)

  // Criar documento PDF
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  })

  // Título
  doc.setFontSize(16)
  doc.text('Relatório de Leads', 14, 15)

  // Data de geração
  doc.setFontSize(10)
  doc.text(
    `Gerado em: ${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR')}`,
    14,
    22
  )

  // Informações do resumo
  const summary = generateReportSummary(leads)
  doc.setFontSize(9)
  doc.text(
    `Total: ${summary.totalLeads} leads | Conversão: ${summary.conversionRate.toFixed(1)}%`,
    14,
    28
  )

  // Preparar dados para a tabela (formatação para jsPDF-autoTable)
  const tableData = rows.map(row => 
    row.map(cell => {
      const cellStr = String(cell || '')
      // Truncar células muito longas
      return cellStr.length > 50 ? cellStr.substring(0, 47) + '...' : cellStr
    })
  )

  // ✅ Adicionar tabela - jspdf-autotable 5.x usa autoTable como função
  // autoTable recebe o documento jsPDF como primeiro parâmetro
  autoTable(doc, {
    head: [headers],
    body: tableData,
    startY: 35,
    styles: { fontSize: 7, cellPadding: 2 },
    headStyles: { fillColor: [66, 139, 202], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    margin: { top: 35, left: 14, right: 14 },
    pageBreak: 'auto',
    rowPageBreak: 'avoid'
  })

  // Gerar blob
  const pdfBlob = doc.output('blob')
  return pdfBlob
}

export function downloadFile(content: string | Blob, filename: string, mimeType: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  URL.revokeObjectURL(url)
}

// ✅ Função auxiliar para mapear pipeline_stage para status (para exibição)
function mapPipelineStageToStatus(pipelineStage: string | null | undefined): string {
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

export function generateReportSummary(leads: LeadWithDetails[]): {
  totalLeads: number
  leadsByStage: Record<string, number>
  conversionRate: number
  averageScore: number
  topSources: Array<{ source: string; count: number }>
  topIntents: Array<{ intent: string; count: number }>
} {
  const totalLeads = leads.length
  
  // ✅ Usar pipeline_stage em vez de status e mapear para exibição
  const leadsByStage = leads.reduce((acc, lead) => {
    const status = mapPipelineStageToStatus(lead.pipeline_stage)
    acc[status] = (acc[status] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // ✅ Verificar pipeline_stage para 'won' em vez de status === 'WON'
  const wonLeads = leads.filter(lead => {
    const stage = lead.pipeline_stage?.toLowerCase() || 'new'
    return stage === 'won'
  }).length
  const conversionRate = totalLeads > 0 ? (wonLeads / totalLeads) * 100 : 0

  // ✅ Calcular score médio com validação (usar lead_score ou score)
  const averageScore = leads.length > 0 
    ? leads.reduce((sum, lead) => {
        const score = lead.lead_score ?? lead.score ?? 0
        return sum + score
      }, 0) / leads.length 
    : 0

  // ✅ Contar fontes com validação (usar lead_source ou source)
  const sourceCounts = leads.reduce((acc, lead) => {
    const source = lead.lead_source || lead.source || 'Desconhecida'
    acc[source] = (acc[source] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const topSources = Object.entries(sourceCounts)
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  // ✅ Contar intenções com validação
  const intentCounts = leads.reduce((acc, lead) => {
    const intent = lead.intent || 'UNKNOWN'
    acc[intent] = (acc[intent] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const topIntents = Object.entries(intentCounts)
    .map(([intent, count]) => ({ intent, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  return {
    totalLeads,
    leadsByStage,
    conversionRate,
    averageScore,
    topSources,
    topIntents
  }
}
