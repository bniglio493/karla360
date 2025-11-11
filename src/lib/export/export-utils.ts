import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export interface ExportOptions {
  format: 'csv' | 'xlsx' | 'pdf' | 'json'
  filename?: string
  includeHeaders?: boolean
  dateFormat?: string
}

export interface ExportData {
  headers: string[]
  rows: (string | number)[][]
  title?: string
  description?: string
}

export class ExportService {
  static async exportToCSV(data: ExportData, options: ExportOptions = { format: 'csv' }) {
    const { headers, rows, title } = data
    const { filename = 'export', includeHeaders = true } = options
    
    let csvContent = ''
    
    // Add title if provided
    if (title) {
      csvContent += `"${title}"\n\n`
    }
    
    // Add headers
    if (includeHeaders) {
      csvContent += headers.map(header => `"${header}"`).join(',') + '\n'
    }
    
    // Add rows
    rows.forEach(row => {
      csvContent += row.map(cell => `"${cell}"`).join(',') + '\n'
    })
    
    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${filename}.csv`
    link.click()
    
    return { success: true, filename: `${filename}.csv` }
  }

  static async exportToXLSX(data: ExportData, options: ExportOptions = { format: 'xlsx' }) {
    // This would require a library like xlsx
    // For now, we'll export as CSV
    console.warn('XLSX export requires xlsx library. Falling back to CSV.')
    return this.exportToCSV(data, { ...options, format: 'csv' })
  }

  static async exportToPDF(data: ExportData, options: ExportOptions = { format: 'pdf' }) {
    // This would require a library like jsPDF
    // For now, we'll create a simple HTML table and print
    const { headers, rows, title, description } = data
    const { filename = 'export' } = options
    
    let html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${title || 'Export'}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #333; margin-bottom: 10px; }
          p { color: #666; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; font-weight: bold; }
          tr:nth-child(even) { background-color: #f9f9f9; }
          .footer { margin-top: 30px; font-size: 12px; color: #999; }
        </style>
      </head>
      <body>
        <h1>${title || 'Export'}</h1>
        ${description ? `<p>${description}</p>` : ''}
        <table>
          <thead>
            <tr>
              ${headers.map(header => `<th>${header}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows.map(row => 
              `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`
            ).join('')}
          </tbody>
        </table>
        <div class="footer">
          Gerado em ${format(new Date(), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
        </div>
      </body>
      </html>
    `
    
    const blob = new Blob([html], { type: 'text/html' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${filename}.html`
    link.click()
    
    return { success: true, filename: `${filename}.html` }
  }

  static async exportToJSON(data: ExportData, options: ExportOptions = { format: 'json' }) {
    const { headers, rows, title, description } = data
    const { filename = 'export' } = options
    
    const jsonData = {
      title,
      description,
      generatedAt: new Date().toISOString(),
      data: rows.map(row => {
        const obj: Record<string, any> = {}
        headers.forEach((header, index) => {
          obj[header] = row[index]
        })
        return obj
      })
    }
    
    const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${filename}.json`
    link.click()
    
    return { success: true, filename: `${filename}.json` }
  }

  static async export(data: ExportData, options: ExportOptions) {
    switch (options.format) {
      case 'csv':
        return this.exportToCSV(data, options)
      case 'xlsx':
        return this.exportToXLSX(data, options)
      case 'pdf':
        return this.exportToPDF(data, options)
      case 'json':
        return this.exportToJSON(data, options)
      default:
        throw new Error(`Unsupported export format: ${options.format}`)
    }
  }
}

// Utility functions for common data transformations
export const ExportHelpers = {
  formatCurrency: (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  },

  formatDate: (date: Date | string) => {
    return format(new Date(date), 'dd/MM/yyyy', { locale: ptBR })
  },

  formatDateTime: (date: Date | string) => {
    return format(new Date(date), 'dd/MM/yyyy HH:mm', { locale: ptBR })
  },

  formatNumber: (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value)
  },

  formatPercentage: (value: number) => {
    return `${value.toFixed(2)}%`
  }
}

// Predefined export templates
export const ExportTemplates = {
  leads: {
    headers: ['Nome', 'Email', 'Telefone', 'Status', 'Prioridade', 'Fonte', 'Data de Criação'],
    transform: (lead: any) => [
      lead.name,
      lead.email,
      lead.phone,
      lead.status,
      lead.priority,
      lead.source,
      ExportHelpers.formatDate(lead.createdAt)
    ]
  },

  properties: {
    headers: ['Título', 'Endereço', 'Preço', 'Tipo', 'Quartos', 'Banheiros', 'Área', 'Status'],
    transform: (property: any) => [
      property.title,
      property.address,
      ExportHelpers.formatCurrency(property.price),
      property.type,
      property.bedrooms,
      property.bathrooms,
      `${property.area}m²`,
      property.status
    ]
  },

  activities: {
    headers: ['Título', 'Tipo', 'Data', 'Descrição', 'Criado por'],
    transform: (activity: any) => [
      activity.title,
      activity.type,
      ExportHelpers.formatDateTime(activity.date),
      activity.description,
      activity.createdBy
    ]
  },

  revenue: {
    headers: ['Mês', 'Receita', 'Leads', 'Deals', 'Taxa de Conversão'],
    transform: (revenue: any) => [
      revenue.month,
      ExportHelpers.formatCurrency(revenue.revenue),
      ExportHelpers.formatNumber(revenue.leads),
      ExportHelpers.formatNumber(revenue.deals),
      ExportHelpers.formatPercentage(revenue.conversionRate)
    ]
  }
}

