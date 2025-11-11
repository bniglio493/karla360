'use client'

import { useState } from 'react'
import { useSubscription } from '@/hooks/use-subscription'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  CreditCard, 
  Download, 
  Calendar,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  X,
  Plus,
  Edit,
  Trash2,
  Eye,
  FileText,
  Building2,
  Users,
  Zap
} from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface BillingManagerProps {
  onUpgrade: (subscriptionId: string) => void
  onDowngrade: (subscriptionId: string) => void
  onCancel: () => void
}

export function BillingManager({ onUpgrade, onDowngrade, onCancel }: BillingManagerProps) {
  const { getSubscriptionType, getOrganizationId } = useSubscription()
  const [selectedTab, setSelectedTab] = useState('overview')
  const [showPaymentForm, setShowPaymentForm] = useState(false)

  const subscriptionType = getSubscriptionType()

  // Mock data - in production this would come from the database
  const currentSubscription = {
    id: 'broker-premium',
    name: 'Broker Premium',
    type: 'BROKER',
    status: 'active',
    billingCycle: 'monthly',
    price: 2990,
    nextBillingDate: '2024-02-21',
    autoRenew: true,
    features: [
      'Gestão de múltiplas imobiliárias',
      'Analytics consolidados',
      'Relatórios avançados',
      'Suporte prioritário',
      'API completa',
      'Integrações ilimitadas'
    ],
    limits: {
      organizations: 50,
      users: 1000,
      groups: 200,
      leads: 10000,
      properties: 50000,
      reports: 1000
    }
  }

  const invoices = [
    {
      id: 'INV-001',
      date: '2024-01-21',
      amount: 2990,
      status: 'paid',
      description: 'Broker Premium - Janeiro 2024'
    },
    {
      id: 'INV-002',
      date: '2023-12-21',
      amount: 2990,
      status: 'paid',
      description: 'Broker Premium - Dezembro 2023'
    },
    {
      id: 'INV-003',
      date: '2023-11-21',
      amount: 2990,
      status: 'paid',
      description: 'Broker Premium - Novembro 2023'
    }
  ]

  const paymentMethods = [
    {
      id: 'pm_1',
      type: 'card',
      last4: '4242',
      brand: 'visa',
      expiryMonth: 12,
      expiryYear: 2025,
      isDefault: true
    },
    {
      id: 'pm_2',
      type: 'card',
      last4: '5555',
      brand: 'mastercard',
      expiryMonth: 8,
      expiryYear: 2026,
      isDefault: false
    }
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Ativa</Badge>
      case 'cancelled':
        return <Badge variant="destructive"><X className="h-3 w-3 mr-1" />Cancelada</Badge>
      case 'past_due':
        return <Badge className="bg-yellow-100 text-yellow-800"><AlertTriangle className="h-3 w-3 mr-1" />Vencida</Badge>
      case 'trialing':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Trial</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getInvoiceStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800">Pago</Badge>
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pendente</Badge>
      case 'failed':
        return <Badge variant="destructive">Falhou</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getCardBrandIcon = (brand: string) => {
    switch (brand) {
      case 'visa':
        return <div className="w-8 h-5 bg-blue-600 rounded text-white text-xs flex items-center justify-center font-bold">V</div>
      case 'mastercard':
        return <div className="w-8 h-5 bg-red-600 rounded text-white text-xs flex items-center justify-center font-bold">M</div>
      case 'amex':
        return <div className="w-8 h-5 bg-green-600 rounded text-white text-xs flex items-center justify-center font-bold">A</div>
      default:
        return <CreditCard className="h-5 w-5 text-gray-400" />
    }
  }

  const tabs = [
    { id: 'overview', label: 'Visão Geral', icon: Eye },
    { id: 'billing', label: 'Cobrança', icon: CreditCard },
    { id: 'invoices', label: 'Faturas', icon: FileText },
    { id: 'payment', label: 'Pagamentos', icon: DollarSign }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestão de Billing</h1>
          <p className="text-gray-600">Gerencie sua assinatura e pagamentos</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          <Button onClick={() => setShowPaymentForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Pagamento
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedTab === tab.id
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {selectedTab === 'overview' && (
        <div className="space-y-6">
          {/* Current Subscription */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Building2 className="h-5 w-5" />
                <span>Assinatura Atual</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold">{currentSubscription.name}</h3>
                  <p className="text-gray-600">{currentSubscription.type}</p>
                  <div className="flex items-center space-x-4 mt-2">
                    {getStatusBadge(currentSubscription.status)}
                    <span className="text-sm text-gray-500">
                      Próxima cobrança: {currentSubscription.nextBillingDate}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">
                    R$ {currentSubscription.price.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500">
                    por {currentSubscription.billingCycle === 'monthly' ? 'mês' : 'ano'}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Usage Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Organizações</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12/50</div>
                <p className="text-xs text-muted-foreground">
                  24% do limite usado
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Usuários</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">245/1000</div>
                <p className="text-xs text-muted-foreground">
                  24% do limite usado
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Leads</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,250/10,000</div>
                <p className="text-xs text-muted-foreground">
                  12% do limite usado
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
              <CardDescription>
                Gerencie sua assinatura
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button variant="outline" onClick={() => onUpgrade('broker-enterprise')}>
                  <Building2 className="h-4 w-4 mr-2" />
                  Fazer Upgrade
                </Button>
                <Button variant="outline" onClick={() => onDowngrade('broker-basic')}>
                  <Users className="h-4 w-4 mr-2" />
                  Fazer Downgrade
                </Button>
                <Button variant="outline" onClick={onCancel}>
                  <X className="h-4 w-4 mr-2" />
                  Cancelar Assinatura
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {selectedTab === 'billing' && (
        <div className="space-y-6">
          {/* Billing Information */}
          <Card>
            <CardHeader>
              <CardTitle>Informações de Cobrança</CardTitle>
              <CardDescription>
                Detalhes da sua assinatura e cobrança
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Plano Atual</label>
                    <p className="text-lg font-semibold">{currentSubscription.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Valor</label>
                    <p className="text-lg font-semibold">
                      R$ {currentSubscription.price.toLocaleString()}
                      <span className="text-sm text-gray-500">
                        /{currentSubscription.billingCycle === 'monthly' ? 'mês' : 'ano'}
                      </span>
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Próxima Cobrança</label>
                    <p className="text-lg font-semibold">{currentSubscription.nextBillingDate}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Renovação Automática</label>
                    <p className="text-lg font-semibold">
                      {currentSubscription.autoRenew ? 'Ativada' : 'Desativada'}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Methods */}
          <Card>
            <CardHeader>
              <CardTitle>Métodos de Pagamento</CardTitle>
              <CardDescription>
                Gerencie seus métodos de pagamento
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentMethods.map((method) => (
                  <div key={method.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getCardBrandIcon(method.brand)}
                      <div>
                        <p className="font-medium">
                          {method.brand.toUpperCase()} •••• {method.last4}
                        </p>
                        <p className="text-sm text-gray-500">
                          Expira em {method.expiryMonth}/{method.expiryYear}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {method.isDefault && (
                        <Badge className="bg-blue-100 text-blue-800">Padrão</Badge>
                      )}
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Remover
                      </Button>
                    </div>
                  </div>
                ))}
                <Button variant="outline" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Método de Pagamento
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {selectedTab === 'invoices' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Histórico de Faturas</CardTitle>
              <CardDescription>
                Todas as suas faturas e pagamentos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {invoices.map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                        <FileText className="h-5 w-5 text-gray-600" />
                      </div>
                      <div>
                        <p className="font-medium">{invoice.description}</p>
                        <p className="text-sm text-gray-500">
                          {invoice.id} • {invoice.date}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-medium">R$ {invoice.amount.toLocaleString()}</p>
                        {getInvoiceStatusBadge(invoice.status)}
                      </div>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {selectedTab === 'payment' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Histórico de Pagamentos</CardTitle>
              <CardDescription>
                Seus pagamentos e transações
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {invoices.map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">{invoice.description}</p>
                        <p className="text-sm text-gray-500">
                          Pago em {invoice.date}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">R$ {invoice.amount.toLocaleString()}</p>
                      <p className="text-sm text-green-600">Pago</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
