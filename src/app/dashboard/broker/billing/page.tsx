'use client'

import { useState } from 'react'
import { useBrokerRedirect } from '@/hooks/use-subscription-redirect'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SubscriptionCard } from '@/components/billing/subscription-card'
import { BillingManager } from '@/components/billing/billing-manager'
import { 
  CreditCard, 
  Download, 
  Plus,
  Building2,
  Users,
  DollarSign,
  Calendar,
  Eye,
  Settings,
  Crown,
  Star,
  ArrowRight,
  Check
} from 'lucide-react'

export default function BrokerBillingPage() {
  const { loading } = useBrokerRedirect()
  const [showBillingManager, setShowBillingManager] = useState(false)
  const [selectedSubscription, setSelectedSubscription] = useState<string | null>(null)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Mock data - in production this would come from the database
  const subscriptions = [
    {
      id: 'broker-basic',
      name: 'Broker Basic',
      description: 'Ideal para brokers iniciantes com poucas imobiliárias',
      price: 990,
      billingCycle: 'monthly' as const,
      features: [
        'Até 5 imobiliárias',
        'Até 100 usuários',
        'Relatórios básicos',
        'Suporte por email',
        'API limitada'
      ],
      limits: {
        organizations: 5,
        users: 100,
        groups: 20,
        leads: 1000,
        properties: 5000,
        reports: 50
      },
      isPopular: false,
      isCurrent: false,
      icon: 'broker' as const
    },
    {
      id: 'broker-premium',
      name: 'Broker Premium',
      description: 'Para brokers estabelecidos com múltiplas imobiliárias',
      price: 2990,
      billingCycle: 'monthly' as const,
      features: [
        'Até 50 imobiliárias',
        'Até 1000 usuários',
        'Analytics avançados',
        'Relatórios personalizados',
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
      },
      isPopular: true,
      isCurrent: true,
      icon: 'broker' as const
    },
    {
      id: 'broker-enterprise',
      name: 'Broker Enterprise',
      description: 'Para grandes brokers com necessidades corporativas',
      price: 5990,
      billingCycle: 'monthly' as const,
      features: [
        'Imobiliárias ilimitadas',
        'Usuários ilimitados',
        'Analytics em tempo real',
        'Relatórios customizados',
        'Suporte 24/7',
        'API completa',
        'Integrações personalizadas',
        'Treinamento dedicado',
        'SLA garantido'
      ],
      limits: {
        organizations: -1, // unlimited
        users: -1,
        groups: -1,
        leads: -1,
        properties: -1,
        reports: -1
      },
      isPopular: false,
      isCurrent: false,
      icon: 'broker' as const
    }
  ]

  const currentSubscription = subscriptions.find(sub => sub.isCurrent)
  const otherSubscriptions = subscriptions.filter(sub => !sub.isCurrent)

  const handleSelectSubscription = (subscriptionId: string) => {
    setSelectedSubscription(subscriptionId)
    // Here you would implement the subscription change logic
    console.log('Selected subscription:', subscriptionId)
  }

  const handleUpgrade = (subscriptionId: string) => {
    console.log('Upgrading to:', subscriptionId)
    // Here you would implement the upgrade logic
  }

  const handleDowngrade = (subscriptionId: string) => {
    console.log('Downgrading to:', subscriptionId)
    // Here you would implement the downgrade logic
  }

  const handleCancel = () => {
    console.log('Cancelling subscription')
    // Here you would implement the cancellation logic
  }

  if (showBillingManager) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestão de Billing</h1>
            <p className="text-gray-600">Gerencie sua assinatura e pagamentos</p>
          </div>
          <Button variant="outline" onClick={() => setShowBillingManager(false)}>
            Voltar
          </Button>
        </div>
        <BillingManager
          onUpgrade={handleUpgrade}
          onDowngrade={handleDowngrade}
          onCancel={handleCancel}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Planos de Assinatura</h1>
          <p className="text-gray-600">Escolha o plano ideal para o seu negócio</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={() => setShowBillingManager(true)}>
            <Settings className="h-4 w-4 mr-2" />
            Gerenciar Billing
          </Button>
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Current Subscription */}
      {currentSubscription && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Crown className="h-5 w-5 text-blue-600" />
              <span>Seu Plano Atual</span>
            </CardTitle>
            <CardDescription>
              Você está usando o {currentSubscription.name}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold">{currentSubscription.name}</h3>
                <p className="text-gray-600">{currentSubscription.description}</p>
                <div className="flex items-center space-x-4 mt-2">
                  <Badge className="bg-blue-100 text-blue-800">
                    <Check className="h-3 w-3 mr-1" />
                    Ativo
                  </Badge>
                  <span className="text-sm text-gray-500">
                    R$ {currentSubscription.price.toLocaleString()}/mês
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-blue-600">
                  R$ {currentSubscription.price.toLocaleString()}
                </div>
                <div className="text-sm text-gray-500">
                  por mês
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Subscription Plans */}
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Outros Planos Disponíveis</h2>
          <p className="text-gray-600 mt-2">
            Escolha o plano que melhor se adapta às suas necessidades
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {otherSubscriptions.map((subscription) => (
            <SubscriptionCard
              key={subscription.id}
              subscription={subscription}
              onSelect={handleSelectSubscription}
              onUpgrade={handleUpgrade}
            />
          ))}
        </div>
      </div>

      {/* Features Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Comparação de Recursos</CardTitle>
          <CardDescription>
            Veja todos os recursos incluídos em cada plano
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium">Recursos</th>
                  {subscriptions.map((sub) => (
                    <th key={sub.id} className="text-center py-3 px-4 font-medium">
                      {sub.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr>
                  <td className="py-3 px-4 font-medium">Imobiliárias</td>
                  {subscriptions.map((sub) => (
                    <td key={sub.id} className="text-center py-3 px-4">
                      {sub.limits.organizations === -1 ? 'Ilimitadas' : sub.limits.organizations}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Usuários</td>
                  {subscriptions.map((sub) => (
                    <td key={sub.id} className="text-center py-3 px-4">
                      {sub.limits.users === -1 ? 'Ilimitados' : sub.limits.users}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Grupos de Liderança</td>
                  {subscriptions.map((sub) => (
                    <td key={sub.id} className="text-center py-3 px-4">
                      {sub.limits.groups === -1 ? 'Ilimitados' : sub.limits.groups}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Leads por Mês</td>
                  {subscriptions.map((sub) => (
                    <td key={sub.id} className="text-center py-3 px-4">
                      {sub.limits.leads === -1 ? 'Ilimitados' : sub.limits.leads.toLocaleString()}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Propriedades</td>
                  {subscriptions.map((sub) => (
                    <td key={sub.id} className="text-center py-3 px-4">
                      {sub.limits.properties === -1 ? 'Ilimitadas' : sub.limits.properties.toLocaleString()}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Relatórios</td>
                  {subscriptions.map((sub) => (
                    <td key={sub.id} className="text-center py-3 px-4">
                      {sub.limits.reports === -1 ? 'Ilimitados' : sub.limits.reports}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Suporte</td>
                  {subscriptions.map((sub) => (
                    <td key={sub.id} className="text-center py-3 px-4">
                      {sub.id === 'broker-basic' ? 'Email' : 
                       sub.id === 'broker-premium' ? 'Prioritário' : '24/7'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* FAQ */}
      <Card>
        <CardHeader>
          <CardTitle>Perguntas Frequentes</CardTitle>
          <CardDescription>
            Tire suas dúvidas sobre nossos planos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-900">Posso alterar meu plano a qualquer momento?</h4>
              <p className="text-sm text-gray-600 mt-1">
                Sim, você pode fazer upgrade ou downgrade do seu plano a qualquer momento. 
                As alterações são aplicadas imediatamente e o valor é ajustado proporcionalmente.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Há período de teste gratuito?</h4>
              <p className="text-sm text-gray-600 mt-1">
                Sim, oferecemos 14 dias de teste gratuito para todos os planos. 
                Não é necessário cartão de crédito para começar.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Posso cancelar a qualquer momento?</h4>
              <p className="text-sm text-gray-600 mt-1">
                Sim, você pode cancelar sua assinatura a qualquer momento. 
                Seu acesso permanece ativo até o final do período de cobrança atual.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
