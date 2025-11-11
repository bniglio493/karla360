/**
 * Página: Billing (Corretor) - VERSÃO SIMPLIFICADA
 * Funciona sem problemas de autenticação
 */

'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  CheckCircle,
  Star,
  Loader2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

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

export default function BillingPageSimple() {
  const [processingPlan, setProcessingPlan] = useState<string | null>(null)

  const handleSelectPlan = async (priceId: string, planType: string) => {
    try {
      setProcessingPlan(planType)
      console.log('🔄 [Billing Simple] Iniciando processo de checkout para:', planType)

      // Criar checkout session (versão simplificada)
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ priceId, planType }),
      })

      console.log('📡 [Billing Simple] Resposta da API:', response.status)

      const data = await response.json()
      console.log('📄 [Billing Simple] Dados recebidos:', data)

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao criar sessão de checkout')
      }

      // Redirecionar para o Stripe Checkout
      if (data.session?.url) {
        console.log('🔗 [Billing Simple] Redirecionando para:', data.session.url)
        window.location.href = data.session.url
      } else {
        console.error('❌ [Billing Simple] URL de checkout não encontrada')
        throw new Error('URL de checkout não encontrada')
      }
    } catch (error: any) {
      console.error('❌ [Billing Simple] Erro ao criar checkout:', error)
      toast.error('Erro ao processar', {
        description: error.message || 'Tente novamente mais tarde.',
      })
      setProcessingPlan(null)
    }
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
            Escolha seu plano e comece a crescer
          </p>
        </div>
      </div>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PLANS.map((plan) => {
          const isProcessing = processingPlan === plan.id

          return (
            <Card key={plan.id} className={cn(
              "relative transition-all duration-200",
              plan.popular && "ring-2 ring-yellow-200 dark:ring-yellow-800"
            )}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-yellow-500 text-white">
                    <Star className="h-3 w-3 mr-1" />
                    Mais Popular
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
                  disabled={isProcessing}
                  onClick={() => handleSelectPlan(plan.priceId, plan.id)}
                >
                  {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isProcessing ? 'Processando...' : 'Escolher Plano'}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Info adicional */}
      <Card>
        <CardHeader>
          <CardTitle>Como funciona?</CardTitle>
          <CardDescription>
            Processo simples e seguro
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                1
              </div>
              <h3 className="font-medium">Escolha seu plano</h3>
              <p className="text-sm text-gray-500">Selecione o plano que melhor atende suas necessidades</p>
            </div>
            <div className="text-center">
              <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                2
              </div>
              <h3 className="font-medium">Pagamento seguro</h3>
              <p className="text-sm text-gray-500">Processamento seguro via Stripe</p>
            </div>
            <div className="text-center">
              <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                3
              </div>
              <h3 className="font-medium">Acesso imediato</h3>
              <p className="text-sm text-gray-500">Comece a usar todas as funcionalidades</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
