/**
 * API Route: Criar Customer no Stripe
 * POST /api/stripe/customers/create
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createStripeCustomer } from '@/lib/stripe/customers'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Verificar autenticação
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    // Pegar dados do body
    const body = await request.json()
    const { email, name, phone, metadata } = body

    // Buscar dados do usuário no Supabase
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email, name, organization_id')
      .eq('id', user.id)
      .single()

    if (userError || !userData) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 })
    }

    // Verificar se já tem stripe_customer_id
    if (userData.stripe_customer_id) {
      return NextResponse.json(
        { error: 'Customer já existe', customer_id: userData.stripe_customer_id },
        { status: 400 }
      )
    }

    // Criar customer no Stripe
    const customer = await createStripeCustomer({
      userId: user.id,
      email: email || userData.email || '',
      name: name || userData.name || undefined,
      phone: phone || undefined,
      metadata: {
        organization_id: userData.organization_id || undefined,
        ...metadata,
      },
    })

    return NextResponse.json({
      success: true,
      customer: {
        id: customer.id,
        email: customer.email,
        name: customer.name,
        metadata: customer.metadata,
      },
    })
  } catch (error: any) {
    console.error('Erro na API de criar customer:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao criar customer' },
      { status: 500 }
    )
  }
}

