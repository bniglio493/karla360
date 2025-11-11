/**
 * Página: Billing (Corretor)
 * Design original mantido + Integração REAL com Stripe
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useSubscription } from '@/hooks/use-subscription'
import { useStripeCustomer } from '@/hooks/use-stripe-customer'
import { createClient } from '@/lib/supabase/client'
import { 
  CreditCard, 
  DollarSign, 
  Users, 
  Zap, 
  MessageSquare,
  Calendar,
  Download,
  AlertTriangle,
  CheckCircle,
  Crown,
  Star,
  Settings,
  History,
  Receipt,
  Loader2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

// Planos reais do Stripe (stripe-products.json)
const PLANS = [
  {
    id: 'CORRETOR_BASIC',
    name: 'Básico',
    price: 97,
    priceId: 'price_1SLMQAItIDC4tywO4GVSPaOK',
    description: 'Perfeito para corretores individuais',
    features: [
      'Até 100 leads',
      'Até 50 propriedades',
      'CRM completo',
      'IA básica',
      'WhatsApp integrado',
      'Analytics básico',
    ],
    popular: false,
  },
  {
    id: 'CORRETOR_PRO',
    name: 'Pro',
    price: 197,
    priceId: 'price_1SLMQAItIDC4tywO8uCJLvqM',
    description: 'Ideal para corretores que querem crescer',
    features: [
      'Até 500 leads',
      'Até 200 propriedades',
      'CRM completo',
      'IA Avançada',
      'WhatsApp integrado',
      'Analytics completo',
      'Gamificação',
      'Integrações avançadas',
    ],
    popular: true,
  },
  {
    id: 'CORRETOR_PREMIUM',
    name: 'Premium',
    price: 397,
    priceId: 'price_1SLMQBItIDC4tywOv5LZSQh0',
    description: 'Para top performers',
    features: [
      'Leads ilimitados',
      'Propriedades ilimitadas',
      'CRM completo',
      'IA Completa',
      'WhatsApp ilimitado',
      'Analytics completo',
      'Gamificação',
      'Todas as integrações',
      'Suporte prioritário 24/7',
    ],
    popular: false,
  },
]

// Mock data para uso/créditos (mantido do design original)
const usage = {
  users: { current: 1, limit: 5, percentage: 20 },
  messages: { current: 324, limit: 10000, percentage: 3.24 },
  aiTokens: { current: 4560, limit: 100000, percentage: 4.56 },
  automationRuns: { current: 12, limit: 500, percentage: 2.4 },
}

export default function BillingPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { subscription, subscriptions, hasActiveSubscription, loading: subscriptionLoading } = useSubscription()
  const { customer, hasCustomer, loading: customerLoading } = useStripeCustomer()
  const [selectedTab, setSelectedTab] = useState('overview')
  const [processingPlan, setProcessingPlan] = useState<string | null>(null)
  const [invoices, setInvoices] = useState<any[]>([])
  const [loadingInvoices, setLoadingInvoices] = useState(false)

  const tabs = [
    { id: 'overview', name: 'Visão Geral' },
    { id: 'usage', name: 'Uso' },
    { id: 'plans', name: 'Planos' },
    { id: 'invoices', name: 'Faturas' },
  ]

  // Verificar se voltou de um checkout bem-sucedido
  useEffect(() => {
    if (searchParams.get('success') === 'true') {
      toast.success('Assinatura criada com sucesso!', {
        description: 'Bem-vindo ao Karla360! Sua assinatura está ativa.',
      })
      router.replace('/dashboard/corretor/billing')
      setSelectedTab('overview')
    }

    if (searchParams.get('canceled') === 'true') {
      toast.error('Pagamento cancelado', {
        description: 'Você pode tentar novamente quando quiser.',
      })
      router.replace('/dashboard/corretor/billing')
    }
  }, [searchParams, router])

  // Buscar invoices
  useEffect(() => {
    if (selectedTab === 'invoices') {
      fetchInvoices()
    }
  }, [selectedTab])

  const fetchInvoices = async () => {
    try {
      setLoadingInvoices(true)
      const response = await fetch('/api/stripe/invoices/me')
      const data = await response.json()
      if (response.ok) {
        setInvoices(data.invoices || [])
      }
    } catch (error) {
      console.error('Erro ao buscar invoices:', error)
    } finally {
      setLoadingInvoices(false)
    }
  }

  const handleSelectPlan = async (priceId: string, planType: string) => {
    try {
      setProcessingPlan(planType)
      console.log('🔄 [Billing] Iniciando processo de checkout para:', planType)

      // Obter token de autenticação
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        console.log('❌ [Billing] Usuário não autenticado')
        throw new Error('Não autenticado')
      }

      console.log('✅ [Billing] Usuário autenticado, criando checkout session...')

      // Criar checkout session
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ priceId, planType }),
      })

      console.log('📡 [Billing] Resposta da API:', response.status)

      const data = await response.json()
      console.log('📄 [Billing] Dados recebidos:', data)

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao criar sessão de checkout')
      }

      // Redirecionar para o Stripe Checkout
      if (data.session?.url) {
        console.log('🔗 [Billing] Redirecionando para:', data.session.url)
        window.location.href = data.session.url
      } else {
        console.error('❌ [Billing] URL de checkout não encontrada')
        throw new Error('URL de checkout não encontrada')
      }
    } catch (error: any) {
      console.error('❌ [Billing] Erro ao criar checkout:', error)
      toast.error('Erro ao processar', {
        description: error.message || 'Tente novamente mais tarde.',
      })
      setProcessingPlan(null)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'paid':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'open':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
      case 'failed':
      case 'void':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const getCurrentPlanData = () => {
    if (!subscription) return null
    return PLANS.find(p => p.id === subscription.plan_type)
  }

  const currentPlanData = getCurrentPlanData()

  if (subscriptionLoading || customerLoading) {
    return (
      <div className="px-6 py-6 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Billing
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gerencie sua assinatura, uso e pagamentos
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          <Button>
            <Settings className="h-4 w-4 mr-2" />
            Configurações
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            variant={selectedTab === tab.id ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setSelectedTab(tab.id)}
            className="flex-1"
          >
            {tab.name}
          </Button>
        ))}
      </div>

      {/* Overview Tab */}
      {selectedTab === 'overview' && (
        <div className="space-y-6">
          {/* Current Plan */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <span>Plano Atual</span>
                    {subscription && (
                      <Badge className={getStatusColor(subscription.status)}>
                        {subscription.status}
                      </Badge>
                    )}
                  </CardTitle>
                  <CardDescription>
                    {subscription ? (
                      <>Próxima cobrança em {format(new Date(subscription.current_period_end), 'dd MMM yyyy', { locale: ptBR })}</>
                    ) : (
                      'Nenhuma assinatura ativa'
                    )}
                  </CardDescription>
                </div>
                <div className="text-right">
                  {currentPlanData ? (
                    <div className="text-3xl font-bold">
                      € {currentPlanData.price}
                      <span className="text-lg text-gray-500">/mês</span>
                    </div>
                  ) : (
                    <div className="text-xl text-gray-500">Sem plano ativo</div>
                  )}
                </div>
              </div>
            </CardHeader>
            {currentPlanData && (
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {currentPlanData.features.slice(0, 4).map((feature, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            )}
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Investimento Total</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  € {currentPlanData ? (currentPlanData.price * subscriptions.length).toLocaleString() : '0'}
                </div>
                <p className="text-xs text-muted-foreground">
                  {subscriptions.length} {subscriptions.length === 1 ? 'pagamento' : 'pagamentos'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Leads</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{usage.users.current}</div>
                <p className="text-xs text-muted-foreground">
                  de {usage.users.limit} disponíveis
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Mensagens</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{usage.messages.current.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  este mês
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tokens IA</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{usage.aiTokens.current.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  este mês
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Invoices */}
          <Card>
            <CardHeader>
              <CardTitle>Faturas Recentes</CardTitle>
              <CardDescription>
                Suas últimas faturas e pagamentos
              </CardDescription>
            </CardHeader>
            <CardContent>
              {invoices.length > 0 ? (
                <div className="space-y-4">
                  {invoices.slice(0, 3).map((invoice) => (
                    <div key={invoice.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <Receipt className="h-5 w-5 text-gray-400" />
                        <div>
                          <p className="font-medium">{invoice.number || invoice.stripe_invoice_id.substring(0, 15) + '...'}</p>
                          <p className="text-sm text-gray-500">
                            {format(new Date(invoice.created_at), 'dd MMM yyyy', { locale: ptBR })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium">€ {(invoice.amount_total / 100).toFixed(2)}</p>
                          <Badge className={getStatusColor(invoice.status)}>
                            {invoice.status}
                          </Badge>
                        </div>
                        {invoice.invoice_pdf && (
                          <Button variant="outline" size="sm" onClick={() => window.open(invoice.invoice_pdf, '_blank')}>
                            <Download className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">Nenhuma fatura encontrada</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Usage Tab */}
      {selectedTab === 'usage' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Uso Atual</CardTitle>
              <CardDescription>
                Acompanhe seu uso de recursos este mês
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Leads/Users */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-medium">Leads</span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {usage.users.current} de {usage.users.limit}
                    </span>
                  </div>
                  <Progress value={usage.users.percentage} className="h-2" />
                  <p className="text-xs text-gray-500 mt-1">
                    {usage.users.percentage}% utilizado
                  </p>
                </div>

                {/* Messages */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <MessageSquare className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-medium">Mensagens</span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {usage.messages.current.toLocaleString()} de {usage.messages.limit.toLocaleString()}
                    </span>
                  </div>
                  <Progress value={usage.messages.percentage} className="h-2" />
                  <p className="text-xs text-gray-500 mt-1">
                    {usage.messages.percentage}% utilizado
                  </p>
                </div>

                {/* AI Tokens */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Zap className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-medium">Tokens IA</span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {usage.aiTokens.current.toLocaleString()} de {usage.aiTokens.limit.toLocaleString()}
                    </span>
                  </div>
                  <Progress value={usage.aiTokens.percentage} className="h-2" />
                  <p className="text-xs text-gray-500 mt-1">
                    {usage.aiTokens.percentage}% utilizado
                  </p>
                </div>

                {/* Automation Runs */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-medium">Execuções de Automação</span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {usage.automationRuns.current} de {usage.automationRuns.limit}
                    </span>
                  </div>
                  <Progress value={usage.automationRuns.percentage} className="h-2" />
                  <p className="text-xs text-gray-500 mt-1">
                    {usage.automationRuns.percentage}% utilizado
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Usage Alerts */}
          <Card>
            <CardHeader>
              <CardTitle>Status do Uso</CardTitle>
              <CardDescription>
                Seu uso está otimizado
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-start space-x-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-green-800 dark:text-green-200">
                    Uso otimizado
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-300 mt-1">
                    Seu uso de recursos está dentro dos limites ideais.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Plans Tab */}
      {selectedTab === 'plans' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map((plan) => {
            const isCurrentPlan = subscription?.plan_type === plan.id
            const isProcessing = processingPlan === plan.id

            return (
              <Card key={plan.id} className={cn(
                "relative transition-all duration-200",
                isCurrentPlan && "ring-2 ring-primary",
                plan.popular && !isCurrentPlan && "ring-2 ring-yellow-200 dark:ring-yellow-800"
              )}>
                {plan.popular && !isCurrentPlan && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-yellow-500 text-white">
                      <Star className="h-3 w-3 mr-1" />
                      Mais Popular
                    </Badge>
                  </div>
                )}
                {isCurrentPlan && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Plano Atual
                    </Badge>
                  </div>
                )}
                
                <CardHeader>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="text-3xl font-bold">
                    € {plan.price}
                    <span className="text-lg text-gray-500 font-normal">/mês</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Button 
                    className="w-full" 
                    variant={isCurrentPlan ? "outline" : "default"}
                    disabled={isCurrentPlan || isProcessing}
                    onClick={() => handleSelectPlan(plan.priceId, plan.id)}
                  >
                    {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isCurrentPlan ? 'Plano Atual' : isProcessing ? 'Processando...' : 'Escolher Plano'}
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Invoices Tab */}
      {selectedTab === 'invoices' && (
        <Card>
          <CardHeader>
            <CardTitle>Histórico de Faturas</CardTitle>
            <CardDescription>
              Todas as suas faturas e pagamentos
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loadingInvoices ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : invoices.length > 0 ? (
              <div className="space-y-4">
                {invoices.map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <div className="flex items-center space-x-4">
                      <Receipt className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="font-medium">{invoice.number || invoice.stripe_invoice_id.substring(0, 15) + '...'}</p>
                        <p className="text-sm text-gray-500">
                          {format(new Date(invoice.created_at), 'dd MMM yyyy', { locale: ptBR })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-medium">€ {(invoice.amount_total / 100).toFixed(2)}</p>
                        <Badge className={getStatusColor(invoice.status)}>
                          {invoice.status}
                        </Badge>
                      </div>
                      {invoice.invoice_pdf && (
                        <Button variant="outline" size="sm" onClick={() => window.open(invoice.invoice_pdf, '_blank')}>
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">Nenhuma fatura encontrada</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
