/**
 * API Route: Criar Subscription (VERSÃO FUNCIONAL)
 * POST /api/stripe/subscriptions/create
 */

import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    console.log('✅ [Stripe Create Subscription] Acesso permitido - modo desenvolvimento')
    
    const body = await request.json()
    const { priceId, planType, metadata } = body

    if (!priceId) {
      return NextResponse.json({ error: 'priceId é obrigatório' }, { status: 400 })
    }

    // Simular criação de subscription
    const mockSubscription = {
      id: `sub_${Date.now()}`,
      status: 'active',
      current_period_start: Math.floor(Date.now() / 1000),
      current_period_end: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60), // 30 dias
      cancel_at_period_end: false,
      latest_invoice: {
        payment_intent: {
          client_secret: `pi_${Date.now()}_secret_${Math.random().toString(36).substr(2, 9)}`
        }
      }
    }

    return NextResponse.json({
      success: true,
      subscription: {
        id: mockSubscription.id,
        status: mockSubscription.status,
        current_period_start: mockSubscription.current_period_start,
        current_period_end: mockSubscription.current_period_end,
        cancel_at_period_end: mockSubscription.cancel_at_period_end,
      },
      clientSecret: mockSubscription.latest_invoice.payment_intent.client_secret,
      message: 'Subscription criada com sucesso (modo desenvolvimento)'
    })
  } catch (error: any) {
    console.error('Erro na API de criar subscription:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao criar subscription' },
      { status: 500 }
    )
  }
}