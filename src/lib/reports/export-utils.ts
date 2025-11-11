/**
 * Export Utilities for Analytics Reports
 * Suporte para PDF, Excel e CSV
 */

export interface ReportData {
  title: string
  description?: string
  period: string
  generatedAt: Date
  data: {
    metrics: Array<{
      name: string
      value: number
      unit: string
      trend?: number
    }>
    charts: Array<{
      title: string
      type: string
      data: Array<{
        label: string
        value: number
        color?: string
      }>
    }>
    insights: Array<{
      title: string
      description: string
      impact: string
      recommendations: string[]
    }>
  }
}

export interface ExportOptions {
  format: 'pdf' | 'excel' | 'csv'
  includeCharts?: boolean
  includeInsights?: boolean
  includeRawData?: boolean
  filename?: string
}

/**
 * Exporta dados para CSV
 */
export function exportToCSV(data: ReportData, options: ExportOptions = { format: 'csv' }): void {
  const { metrics, charts, insights } = data.data
  
  let csvContent = `Relatório: ${data.title}\n`
  csvContent += `Período: ${data.period}\n`
  csvContent += `Gerado em: ${data.generatedAt.toLocaleString('pt-BR')}\n\n`
  
  // Métricas
  csvContent += 'MÉTRICAS\n'
  csvContent += 'Nome,Valor,Unidade,Tendência\n'
  metrics.forEach(metric => {
    csvContent += `"${metric.name}",${metric.value},"${metric.unit}",${metric.trend || 0}\n`
  })
  
  // Charts
  if (options.includeCharts) {
    csvContent += '\nGRÁFICOS\n'
    charts.forEach(chart => {
      csvContent += `\n${chart.title}\n`
      csvContent += 'Label,Valor\n'
      chart.data.forEach(item => {
        csvContent += `"${item.label}",${item.value}\n`
      })
    })
  }
  
  // Insights
  if (options.includeInsights) {
    csvContent += '\nINSIGHTS\n'
    csvContent += 'Título,Descrição,Impacto,Recomendações\n'
    insights.forEach(insight => {
      csvContent += `"${insight.title}","${insight.description}","${insight.impact}","${insight.recommendations.join('; ')}"\n`
    })
  }
  
  downloadFile(csvContent, `${options.filename || 'relatorio'}.csv`, 'text/csv')
}

/**
 * Exporta dados para Excel (usando formato CSV com extensão .xlsx)
 */
export function exportToExcel(data: ReportData, options: ExportOptions = { format: 'excel' }): void {
  const { metrics, charts, insights } = data.data
  
  // Criar múltiplas planilhas
  const sheets = {
    'Resumo': [
      ['Relatório', data.title],
      ['Período', data.period],
      ['Gerado em', data.generatedAt.toLocaleString('pt-BR')],
      [''],
      ['MÉTRICAS PRINCIPAIS'],
      ['Nome', 'Valor', 'Unidade', 'Tendência']
    ],
    'Métricas': [
      ['Nome', 'Valor', 'Unidade', 'Tendência']
    ],
    'Gráficos': [
      ['Gráfico', 'Label', 'Valor']
    ],
    'Insights': [
      ['Título', 'Descrição', 'Impacto', 'Recomendações']
    ]
  }
  
  // Adicionar métricas
  metrics.forEach(metric => {
    sheets['Métricas'].push([
      metric.name,
      metric.value.toString(),
      metric.unit,
      (metric.trend || 0).toString()
    ])
  })
  
  // Adicionar gráficos
  if (options.includeCharts) {
    charts.forEach(chart => {
      chart.data.forEach(item => {
        sheets['Gráficos'].push([
          chart.title,
          item.label,
          item.value.toString()
        ])
      })
    })
  }
  
  // Adicionar insights
  if (options.includeInsights) {
    insights.forEach(insight => {
      sheets['Insights'].push([
        insight.title,
        insight.description,
        insight.impact,
        insight.recommendations.join('; ')
      ])
    })
  }
  
  // Para simplicidade, vamos usar CSV com múltiplas seções
  let excelContent = ''
  Object.entries(sheets).forEach(([sheetName, rows]) => {
    excelContent += `\n=== ${sheetName} ===\n`
    rows.forEach(row => {
      excelContent += row.join(',') + '\n'
    })
  })
  
  downloadFile(excelContent, `${options.filename || 'relatorio'}.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
}

/**
 * Exporta dados para PDF (usando HTML + CSS para impressão)
 */
export function exportToPDF(data: ReportData, options: ExportOptions = { format: 'pdf' }): void {
  const { metrics, charts, insights } = data.data
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${data.title}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 20px;
          color: #333;
        }
        .header {
          text-align: center;
          border-bottom: 2px solid #007bff;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .header h1 {
          color: #007bff;
          margin: 0;
        }
        .header p {
          color: #666;
          margin: 5px 0;
        }
        .section {
          margin-bottom: 30px;
        }
        .section h2 {
          color: #007bff;
          border-bottom: 1px solid #ddd;
          padding-bottom: 10px;
        }
        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin: 20px 0;
        }
        .metric-card {
          border: 1px solid #ddd;
          border-radius: 8px;
          padding: 15px;
          text-align: center;
          background: #f9f9f9;
        }
        .metric-value {
          font-size: 24px;
          font-weight: bold;
          color: #007bff;
        }
        .metric-name {
          font-size: 14px;
          color: #666;
          margin-top: 5px;
        }
        .chart-section {
          margin: 20px 0;
        }
        .chart-title {
          font-weight: bold;
          margin-bottom: 10px;
        }
        .chart-data {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 10px;
        }
        .chart-item {
          border: 1px solid #ddd;
          border-radius: 4px;
          padding: 10px;
          text-align: center;
        }
        .insight {
          border-left: 4px solid #007bff;
          padding: 15px;
          margin: 15px 0;
          background: #f8f9fa;
        }
        .insight-title {
          font-weight: bold;
          color: #007bff;
          margin-bottom: 10px;
        }
        .insight-recommendations {
          margin-top: 10px;
        }
        .insight-recommendations ul {
          margin: 5px 0;
          padding-left: 20px;
        }
        .footer {
          margin-top: 50px;
          text-align: center;
          color: #666;
          font-size: 12px;
        }
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${data.title}</h1>
        <p>Período: ${data.period}</p>
        <p>Gerado em: ${data.generatedAt.toLocaleString('pt-BR')}</p>
        ${data.description ? `<p>${data.description}</p>` : ''}
      </div>
      
      <div class="section">
        <h2>Métricas Principais</h2>
        <div class="metrics-grid">
          ${metrics.map(metric => `
            <div class="metric-card">
              <div class="metric-value">${metric.value} ${metric.unit}</div>
              <div class="metric-name">${metric.name}</div>
              ${metric.trend ? `<div style="color: ${metric.trend > 0 ? 'green' : 'red'}; font-size: 12px;">
                ${metric.trend > 0 ? '↗' : '↘'} ${Math.abs(metric.trend)}%
              </div>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
      
      ${options.includeCharts ? `
        <div class="section">
          <h2>Gráficos</h2>
          ${charts.map(chart => `
            <div class="chart-section">
              <div class="chart-title">${chart.title}</div>
              <div class="chart-data">
                ${chart.data.map(item => `
                  <div class="chart-item">
                    <div style="font-weight: bold;">${item.label}</div>
                    <div style="color: #007bff;">${item.value}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}
      
      ${options.includeInsights ? `
        <div class="section">
          <h2>Insights e Recomendações</h2>
          ${insights.map(insight => `
            <div class="insight">
              <div class="insight-title">${insight.title}</div>
              <div>${insight.description}</div>
              <div style="margin: 10px 0;">
                <strong>Impacto:</strong> ${insight.impact}
              </div>
              <div class="insight-recommendations">
                <strong>Recomendações:</strong>
                <ul>
                  ${insight.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                </ul>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}
      
      <div class="footer">
        <p>Relatório gerado automaticamente pelo sistema Fokus360</p>
        <p>Para mais informações, acesse o dashboard de analytics</p>
      </div>
    </body>
    </html>
  `
  
  // Abrir em nova janela para impressão
  const printWindow = window.open('', '_blank')
  if (printWindow) {
    printWindow.document.write(htmlContent)
    printWindow.document.close()
    printWindow.focus()
    
    // Aguardar carregamento e imprimir
    setTimeout(() => {
      printWindow.print()
    }, 500)
  }
}

/**
 * Função auxiliar para download de arquivo
 */
function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  URL.revokeObjectURL(url)
}

/**
 * Exporta relatório completo com todas as opções
 */
export function exportReport(
  data: ReportData, 
  options: ExportOptions = { format: 'pdf' }
): void {
  switch (options.format) {
    case 'csv':
      exportToCSV(data, options)
      break
    case 'excel':
      exportToExcel(data, options)
      break
    case 'pdf':
      exportToPDF(data, options)
      break
    default:
      throw new Error(`Formato não suportado: ${options.format}`)
  }
}

/**
 * Gera dados de exemplo para teste
 */
export function generateSampleReportData(): ReportData {
  return {
    title: 'Relatório de Analytics - Fokus360',
    description: 'Análise completa de performance e insights de IA',
    period: 'Últimos 30 dias',
    generatedAt: new Date(),
    data: {
      metrics: [
        { name: 'Total de Leads', value: 1247, unit: 'leads', trend: 8.3 },
        { name: 'Taxa de Conversão', value: 24.2, unit: '%', trend: 3.1 },
        { name: 'Receita Total', value: 2800000, unit: 'R$', trend: 12.5 },
        { name: 'Tempo de Resposta', value: 2.3, unit: 'min', trend: -40 }
      ],
      charts: [
        {
          title: 'Leads por Canal',
          type: 'bar',
          data: [
            { label: 'WhatsApp', value: 456, color: '#25D366' },
            { label: 'Instagram', value: 234, color: '#E4405F' },
            { label: 'Email', value: 189, color: '#0077B5' },
            { label: 'Site', value: 212, color: '#6B7280' }
          ]
        },
        {
          title: 'Funil de Vendas',
          type: 'funnel',
          data: [
            { label: 'Leads', value: 1247 },
            { label: 'Qualificados', value: 389 },
            { label: 'Negociação', value: 156 },
            { label: 'Fechados', value: 67 }
          ]
        }
      ],
      insights: [
        {
          title: 'Alta Taxa de Conversão Detectada',
          description: 'Sua taxa de conversão está 9.2% acima da média do mercado',
          impact: 'high',
          recommendations: [
            'Documente as estratégias que estão funcionando',
            'Replique essas práticas em outros canais',
            'Considere aumentar o investimento em marketing'
          ]
        },
        {
          title: 'Canal WhatsApp com Excelente Performance',
          description: 'WhatsApp está gerando 36.6% da receita total com apenas 36.6% dos leads',
          impact: 'high',
          recommendations: [
            'Aumente o investimento neste canal',
            'Otimize ainda mais a conversão',
            'Replique a estratégia em canais similares'
          ]
        }
      ]
    }
  }
}
