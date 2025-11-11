'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { 
  CreditCard, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Users,
  DollarSign,
  Calendar,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  Download,
  Upload,
  Settings
} from 'lucide-react'

interface Invoice {
  id: string
  invoice_number: string
  client_name: string
  client_email: string
  client_nif: string
  amount: number
  currency: string
  status: 'pending' | 'paid' | 'overdue' | 'cancelled'
  due_date: string
  created_at: string
  items: {
    description: string
    quantity: number
    price: number
  }[]
}

interface BillingConfig {
  company_name: string
  company_nif: string
  company_address: string
  company_phone: string
  company_email: string
  iva_rate: number
  payment_terms: number
  invoice_prefix: string
}

export default function AdminBillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  
  const [newInvoice, setNewInvoice] = useState({
    client_name: '',
    client_email: '',
    client_nif: '',
    amount: 0,
    currency: 'EUR',
    due_date: '',
    items: [{ description: '', quantity: 1, price: 0 }]
  })
  
  const [formData, setFormData] = useState({
    client_name: '',
    client_email: '',
    client_nif: '',
    amount: 0,
    currency: 'EUR',
    due_date: '',
    items: [{ description: '', quantity: 1, price: 0 }]
  })

  const [billingConfig, setBillingConfig] = useState<BillingConfig>({
    company_name: 'Karla360 Lda',
    company_nif: '123456789',
    company_address: 'Rua Exemplo, 123, Lisboa, Portugal',
    company_phone: '+351 123 456 789',
    company_email: 'faturação@fokus360.pt',
    iva_rate: 23,
    payment_terms: 30,
    invoice_prefix: 'FOK'
  })

  const supabase = createClient()

  useEffect(() => {
    loadInvoices()
  }, [])

  const loadInvoices = async () => {
    try {
      setLoading(true)
      // Mock data for demonstration
      const mockInvoices: Invoice[] = [
        {
          id: '1',
          invoice_number: 'FOK-2024-001',
          client_name: 'Imobiliária ABC',
          client_email: 'contato@abc.pt',
          client_nif: '987654321',
          amount: 299.90,
          currency: 'EUR',
          status: 'paid',
          due_date: '2024-02-15',
          created_at: '2024-01-15',
          items: [
            { description: 'Plano Professional - Janeiro 2024', quantity: 1, price: 299.90 }
          ]
        },
        {
          id: '2',
          invoice_number: 'FOK-2024-002',
          client_name: 'Corretor João Silva',
          client_email: 'joao@email.com',
          client_nif: '123456789',
          amount: 29.90,
          currency: 'EUR',
          status: 'pending',
          due_date: '2024-02-20',
          created_at: '2024-01-20',
          items: [
            { description: 'Plano Starter - Janeiro 2024', quantity: 1, price: 29.90 }
          ]
        },
        {
          id: '3',
          invoice_number: 'FOK-2024-003',
          client_name: 'Imobiliária XYZ',
          client_email: 'admin@xyz.pt',
          client_nif: '456789123',
          amount: 599.80,
          currency: 'EUR',
          status: 'overdue',
          due_date: '2024-01-30',
          created_at: '2024-01-01',
          items: [
            { description: 'Plano Enterprise - Janeiro 2024', quantity: 2, price: 299.90 }
          ]
        }
      ]
      
      setInvoices(mockInvoices)
    } catch (error) {
      console.error('Error loading invoices:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)

    try {
      const invoiceNumber = `${billingConfig.invoice_prefix}-2024-${String(invoices.length + 1).padStart(3, '0')}`
      
      const newInv: Invoice = {
        id: Date.now().toString(),
        invoice_number: invoiceNumber,
        client_name: newInvoice.client_name,
        client_email: newInvoice.client_email,
        client_nif: newInvoice.client_nif,
        amount: newInvoice.amount,
        currency: newInvoice.currency,
        status: 'pending',
        due_date: newInvoice.due_date,
        created_at: new Date().toISOString(),
        items: newInvoice.items
      }

      setInvoices(prev => [newInv, ...prev])
      setNewInvoice({
        client_name: '',
        client_email: '',
        client_nif: '',
        amount: 0,
        currency: 'EUR',
        due_date: '',
        items: [{ description: '', quantity: 1, price: 0 }]
      })
      setIsCreateModalOpen(false)
    } catch (error) {
      console.error('Error creating invoice:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const handleEditInvoice = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedInvoice) return

    setIsUpdating(true)
    try {
      const updatedInv: Invoice = {
        ...selectedInvoice,
        client_name: formData.client_name,
        client_email: formData.client_email,
        client_nif: formData.client_nif,
        amount: formData.amount,
        currency: formData.currency,
        due_date: formData.due_date,
        items: formData.items
      }

      setInvoices(prev => prev.map(inv => inv.id === selectedInvoice.id ? updatedInv : inv))
      setIsEditModalOpen(false)
      setSelectedInvoice(null)
    } catch (error) {
      console.error('Error updating invoice:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleUpdateConfig = async (e: React.FormEvent) => {
    e.preventDefault()
    // Here you would save to database
    setIsConfigModalOpen(false)
  }

  const openEditModal = (invoice: Invoice) => {
    setSelectedInvoice(invoice)
    setFormData({
      client_name: invoice.client_name,
      client_email: invoice.client_email,
      client_nif: invoice.client_nif,
      amount: invoice.amount,
      currency: invoice.currency,
      due_date: invoice.due_date,
      items: invoice.items
    })
    setIsEditModalOpen(true)
  }

  const filteredInvoices = invoices.filter(inv =>
    inv.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.client_email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', text: 'Pendente' },
      paid: { color: 'bg-green-100 text-green-800', text: 'Pago' },
      overdue: { color: 'bg-red-100 text-red-800', text: 'Vencido' },
      cancelled: { color: 'bg-gray-100 text-gray-800', text: 'Cancelado' }
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending
    return <Badge className={config.color}>{config.text}</Badge>
  }

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('pt-PT', {
      style: 'currency',
      currency: currency
    }).format(price)
  }

  const calculateTotalRevenue = () => {
    return invoices
      .filter(inv => inv.status === 'paid')
      .reduce((acc, inv) => acc + inv.amount, 0)
  }

  const calculatePendingAmount = () => {
    return invoices
      .filter(inv => inv.status === 'pending')
      .reduce((acc, inv) => acc + inv.amount, 0)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Faturação Portuguesa</h1>
          <p className="text-gray-600">Gerencie faturas e configurações de faturação</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={() => setIsConfigModalOpen(true)}>
            <Settings className="h-4 w-4 mr-2" />
            Configurações
          </Button>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Nova Fatura
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Faturas</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{invoices.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPrice(calculateTotalRevenue(), 'EUR')}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendente</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPrice(calculatePendingAmount(), 'EUR')}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Faturas Pagas</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {invoices.filter(inv => inv.status === 'paid').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Faturas</CardTitle>
          <CardDescription>
            Visualize e gerencie todas as faturas do sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Buscar faturas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </div>

          {/* Invoices Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Número</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Vencimento</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Carregando faturas...
                    </TableCell>
                  </TableRow>
                ) : filteredInvoices.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Nenhuma fatura encontrada
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredInvoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell>
                        <div className="font-medium">{invoice.invoice_number}</div>
                        <div className="text-sm text-gray-500">
                          {new Date(invoice.created_at).toLocaleDateString('pt-BR')}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">{invoice.client_name}</div>
                          <div className="text-sm text-gray-500">{invoice.client_email}</div>
                          <div className="text-sm text-gray-500">NIF: {invoice.client_nif}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">
                          {formatPrice(invoice.amount, invoice.currency)}
                        </div>
                        <div className="text-sm text-gray-500">
                          IVA: {formatPrice(invoice.amount * 0.23, invoice.currency)}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(invoice.status)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm">
                          <Calendar className="h-3 w-3 mr-1" />
                          {new Date(invoice.due_date).toLocaleDateString('pt-BR')}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(invoice)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create Invoice Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Criar Nova Fatura</h3>
              <p className="text-sm text-gray-600">
                Crie uma nova fatura para um cliente.
              </p>
            </div>
            <form onSubmit={handleCreateInvoice} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="client_name">Nome do Cliente</Label>
                  <Input
                    id="client_name"
                    value={newInvoice.client_name}
                    onChange={(e) => setNewInvoice({...newInvoice, client_name: e.target.value})}
                    placeholder="Nome da empresa"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="client_email">Email</Label>
                  <Input
                    id="client_email"
                    type="email"
                    value={newInvoice.client_email}
                    onChange={(e) => setNewInvoice({...newInvoice, client_email: e.target.value})}
                    placeholder="contato@empresa.pt"
                    required
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="client_nif">NIF</Label>
                  <Input
                    id="client_nif"
                    value={newInvoice.client_nif}
                    onChange={(e) => setNewInvoice({...newInvoice, client_nif: e.target.value})}
                    placeholder="123456789"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount">Valor (sem IVA)</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={newInvoice.amount}
                    onChange={(e) => setNewInvoice({...newInvoice, amount: parseFloat(e.target.value)})}
                    placeholder="299.90"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="currency">Moeda</Label>
                  <Select value={newInvoice.currency} onValueChange={(value) => setNewInvoice({...newInvoice, currency: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EUR">EUR (Euro)</SelectItem>
                      <SelectItem value="BRL">BRL (Real)</SelectItem>
                      <SelectItem value="USD">USD (Dólar)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="due_date">Data de Vencimento</Label>
                  <Input
                    id="due_date"
                    type="date"
                    value={newInvoice.due_date}
                    onChange={(e) => setNewInvoice({...newInvoice, due_date: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Itens da Fatura</Label>
                {newInvoice.items.map((item, index) => (
                  <div key={index} className="grid grid-cols-3 gap-2">
                    <Input
                      placeholder="Descrição"
                      value={item.description}
                      onChange={(e) => {
                        const newItems = [...newInvoice.items]
                        newItems[index].description = e.target.value
                        setNewInvoice({...newInvoice, items: newItems})
                      }}
                    />
                    <Input
                      type="number"
                      placeholder="Qtd"
                      value={item.quantity}
                      onChange={(e) => {
                        const newItems = [...newInvoice.items]
                        newItems[index].quantity = parseInt(e.target.value)
                        setNewInvoice({...newInvoice, items: newItems})
                      }}
                    />
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Preço"
                      value={item.price}
                      onChange={(e) => {
                        const newItems = [...newInvoice.items]
                        newItems[index].price = parseFloat(e.target.value)
                        setNewInvoice({...newInvoice, items: newItems})
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating ? 'Criando...' : 'Criar Fatura'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Invoice Modal */}
      {isEditModalOpen && selectedInvoice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Editar Fatura</h3>
              <p className="text-sm text-gray-600">
                Edite as informações da fatura.
              </p>
            </div>
            <form onSubmit={handleEditInvoice} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit_client_name">Nome do Cliente</Label>
                  <Input
                    id="edit_client_name"
                    value={formData.client_name}
                    onChange={(e) => setFormData({...formData, client_name: e.target.value})}
                    placeholder="Nome da empresa"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_client_email">Email</Label>
                  <Input
                    id="edit_client_email"
                    type="email"
                    value={formData.client_email}
                    onChange={(e) => setFormData({...formData, client_email: e.target.value})}
                    placeholder="contato@empresa.pt"
                    required
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit_client_nif">NIF</Label>
                  <Input
                    id="edit_client_nif"
                    value={formData.client_nif}
                    onChange={(e) => setFormData({...formData, client_nif: e.target.value})}
                    placeholder="123456789"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_amount">Valor (sem IVA)</Label>
                  <Input
                    id="edit_amount"
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value)})}
                    placeholder="299.90"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit_currency">Moeda</Label>
                  <Select value={formData.currency} onValueChange={(value) => setFormData({...formData, currency: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EUR">EUR (Euro)</SelectItem>
                      <SelectItem value="BRL">BRL (Real)</SelectItem>
                      <SelectItem value="USD">USD (Dólar)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_due_date">Data de Vencimento</Label>
                  <Input
                    id="edit_due_date"
                    type="date"
                    value={formData.due_date}
                    onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isUpdating}>
                  {isUpdating ? 'Salvando...' : 'Salvar Alterações'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Billing Configuration Modal */}
      {isConfigModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Configurações de Faturação</h3>
              <p className="text-sm text-gray-600">
                Configure as informações da sua empresa para faturação.
              </p>
            </div>
            <form onSubmit={handleUpdateConfig} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="company_name">Nome da Empresa</Label>
                <Input
                  id="company_name"
                  value={billingConfig.company_name}
                  onChange={(e) => setBillingConfig({...billingConfig, company_name: e.target.value})}
                  placeholder="Sua Empresa Lda"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="company_nif">NIF da Empresa</Label>
                <Input
                  id="company_nif"
                  value={billingConfig.company_nif}
                  onChange={(e) => setBillingConfig({...billingConfig, company_nif: e.target.value})}
                  placeholder="123456789"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="company_address">Endereço</Label>
                <Input
                  id="company_address"
                  value={billingConfig.company_address}
                  onChange={(e) => setBillingConfig({...billingConfig, company_address: e.target.value})}
                  placeholder="Rua, Cidade, País"
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="company_phone">Telefone</Label>
                  <Input
                    id="company_phone"
                    value={billingConfig.company_phone}
                    onChange={(e) => setBillingConfig({...billingConfig, company_phone: e.target.value})}
                    placeholder="+351 123 456 789"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company_email">Email</Label>
                  <Input
                    id="company_email"
                    type="email"
                    value={billingConfig.company_email}
                    onChange={(e) => setBillingConfig({...billingConfig, company_email: e.target.value})}
                    placeholder="faturação@empresa.pt"
                    required
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="iva_rate">Taxa de IVA (%)</Label>
                  <Input
                    id="iva_rate"
                    type="number"
                    value={billingConfig.iva_rate}
                    onChange={(e) => setBillingConfig({...billingConfig, iva_rate: parseFloat(e.target.value)})}
                    placeholder="23"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="payment_terms">Prazo de Pagamento (dias)</Label>
                  <Input
                    id="payment_terms"
                    type="number"
                    value={billingConfig.payment_terms}
                    onChange={(e) => setBillingConfig({...billingConfig, payment_terms: parseInt(e.target.value)})}
                    placeholder="30"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="invoice_prefix">Prefixo da Fatura</Label>
                <Input
                  id="invoice_prefix"
                  value={billingConfig.invoice_prefix}
                  onChange={(e) => setBillingConfig({...billingConfig, invoice_prefix: e.target.value})}
                  placeholder="FOK"
                  required
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsConfigModalOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit">
                  Salvar Configurações
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}