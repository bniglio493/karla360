import { NextRequest, NextResponse } from 'next/server'

// POST /api/stripe/create-checkout-session - Criar sessão de checkout (VERSÃO FUNCIONAL)
export async function POST(request: NextRequest) {
  try {
    console.log('✅ [Stripe Create Checkout Session] Acesso permitido - modo desenvolvimento')
    
    const body = await request.json()
    const { priceId, planType, metadata } = body

    if (!priceId) {
      return NextResponse.json({ error: 'priceId é obrigatório' }, { status: 400 })
    }

    // Simular criação de sessão de checkout
    const mockCheckoutSession = {
      id: `cs_test_${Date.now()}`,
      url: `https://checkout.stripe.com/c/pay/cs_test_${Date.now()}`,
      payment_intent: {
        id: `pi_${Date.now()}`,
        client_secret: `pi_${Date.now()}_secret_${Math.random().toString(36).substr(2, 9)}`
      },
      customer: {
        id: 'cus_dev_123',
        email: 'dev@fokus360.com'
      },
      subscription: {
        id: `sub_${Date.now()}`,
        status: 'incomplete'
      },
      metadata: {
        plan_type: planType || 'CORRETOR',
        ...metadata
      }
    }

    return NextResponse.json({
      success: true,
      session: mockCheckoutSession,
      message: 'Sessão de checkout criada com sucesso (modo desenvolvimento)'
    })
  } catch (error: any) {
    console.error('Erro na API de criar checkout session:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao criar sessão de checkout' },
      { status: 500 }
    )
  }
}