/**
 * Componente: Invoice History
 * Exibir histórico de faturas
 */

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Loader2, Download, ExternalLink, Receipt } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface Invoice {
  id: string
  stripe_invoice_id: string
  amount_total: number
  amount_paid: number
  currency: string
  status: string
  invoice_pdf: string | null
  hosted_invoice_url: string | null
  number: string | null
  paid_at: string | null
  created_at: string
}

export function InvoiceHistory() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchInvoices()
  }, [])

  const fetchInvoices = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/stripe/invoices/me')
      const data = await response.json()

      if (response.ok) {
        setInvoices(data.invoices || [])
      } else {
        setError(data.error || 'Erro ao carregar faturas')
      }
    } catch (err: any) {
      console.error('Erro ao buscar invoices:', err)
      setError('Erro ao carregar faturas')
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return (
          <Badge variant="outline" className="text-green-600">
            Paga
          </Badge>
        )
      case 'open':
        return (
          <Badge variant="outline" className="text-orange-600">
            Em aberto
          </Badge>
        )
      case 'void':
        return (
          <Badge variant="outline" className="text-gray-600">
            Cancelada
          </Badge>
        )
      case 'uncollectible':
        return (
          <Badge variant="outline" className="text-red-600">
            Não cobrável
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const formatCurrency = (amount: number, currency: string) => {
    const value = amount / 100
    const symbol = currency === 'eur' ? '€' : currency === 'brl' ? 'R$' : '$'
    return `${symbol} ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center gap-2 text-sm text-red-600">
            {error}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (invoices.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Faturas</CardTitle>
          <CardDescription>Suas faturas aparecerão aqui</CardDescription>
        </CardHeader>
        <CardContent className="py-8">
          <div className="text-center text-muted-foreground">
            <Receipt className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>Nenhuma fatura encontrada</p>
            <p className="text-sm mt-1">Suas faturas aparecerão aqui após o primeiro pagamento.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Histórico de Faturas</CardTitle>
        <CardDescription>Visualize e baixe suas faturas anteriores</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Número</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell className="font-mono text-sm">
                  {invoice.number || invoice.stripe_invoice_id.substring(0, 12) + '...'}
                </TableCell>
                <TableCell>
                  {invoice.paid_at
                    ? format(new Date(invoice.paid_at), 'dd MMM yyyy', { locale: ptBR })
                    : format(new Date(invoice.created_at), 'dd MMM yyyy', { locale: ptBR })}
                </TableCell>
                <TableCell>{formatCurrency(invoice.amount_total, invoice.currency)}</TableCell>
                <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                <TableCell className="text-right space-x-2">
                  {invoice.invoice_pdf && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(invoice.invoice_pdf!, '_blank')}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  )}
                  {invoice.hosted_invoice_url && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(invoice.hosted_invoice_url!, '_blank')}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

