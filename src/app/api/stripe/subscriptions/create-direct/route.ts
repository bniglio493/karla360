import { NextRequest, NextResponse } from 'next/server'
import { updateActivePlan } from '@/lib/subscription-state'

// POST /api/stripe/subscriptions/create-direct - Criar assinatura diretamente no cartão salvo
export async function POST(request: NextRequest) {
  try {
    console.log('✅ [Stripe Create Direct Subscription] Modo demonstração')
    
    const body = await request.json()
    const { priceId, planType, paymentMethodId } = body

    if (!priceId || !planType || !paymentMethodId) {
      return NextResponse.json({ 
        error: 'priceId, planType e paymentMethodId são obrigatórios' 
      }, { status: 400 })
    }

    // Atualizar o plano ativo diretamente
    console.log('🔄 [Create Direct] Atualizando plano ativo para:', planType)
    const updatedPlan = updateActivePlan(planType, priceId)
    console.log('✅ [Create Direct] Plano atualizado:', updatedPlan.plan_type)

    // Simular criação de assinatura para demonstração
    const mockSubscription = {
      id: `sub_demo_${Date.now()}`,
      organization_id: 'org_demo_123',
      stripe_subscription_id: `sub_stripe_${Date.now()}`,
      stripe_customer_id: 'cus_demo_123',
      status: 'active',
      plan_type: planType,
      price_id: priceId,
      product_id: 'prod_demo_123',
      current_period_start: new Date().toISOString(),
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 dias
      cancel_at_period_end: false,
      metadata: {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    return NextResponse.json({
      success: true,
      subscription: mockSubscription,
      message: `Assinatura criada com sucesso - Plano ${planType} ativado (modo demonstração)`
    })
  } catch (error: any) {
    console.error('Erro na API de criar subscription direta:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao criar assinatura' },
      { status: 500 }
    )
  }
}
