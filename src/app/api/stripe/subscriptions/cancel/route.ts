import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { cancelSubscription } from '@/lib/stripe/subscriptions'

/**
 * API Route: Cancelar Subscription
 * POST /api/stripe/subscriptions/cancel
 */
export async function POST(request: NextRequest) {
  try {
    console.log('🔄 [Cancel Subscription API] Iniciando cancelamento...')
    
    // Em modo desenvolvimento, usar subscription-state (sem autenticação necessária)
    if (process.env.NODE_ENV === 'development' || 
        process.env.NEXT_PUBLIC_APP_URL?.includes('localhost')) {
      
      console.log('🔧 [Cancel Subscription API] Modo desenvolvimento - usando subscription-state')
      
      const body = await request.json()
      const { subscriptionId, immediately = false } = body

      if (!subscriptionId) {
        return NextResponse.json({ 
          error: 'subscriptionId é obrigatório' 
        }, { status: 400 })
      }

      // Em modo desenvolvimento, apenas marcar como cancelada no estado
      // (subscription-state não tem função de cancelar, então simular)
      console.log('✅ [Cancel Subscription API] Cancelamento simulado (modo desenvolvimento)')

      return NextResponse.json({
        success: true,
        subscription: {
          id: subscriptionId,
          status: immediately ? 'canceled' : 'active',
          cancel_at_period_end: !immediately,
          canceled_at: immediately ? new Date().toISOString() : null,
        },
        message: immediately 
          ? 'Assinatura cancelada imediatamente (modo desenvolvimento)' 
          : 'Assinatura será cancelada no final do período (modo desenvolvimento)',
      })
    }
    
    // Modo produção - usar autenticação real
    const allCookies = request.cookies.getAll()
    console.log('🍪 [Cancel Subscription API] Cookies recebidos:', allCookies.length)
    
    const supabase = await createClient()

    // Verificar autenticação
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    
    let user = session?.user
    let authError = sessionError
    
    if (!user) {
      const {
        data: { user: userFromGetUser },
        error: getUserError,
      } = await supabase.auth.getUser()

      user = userFromGetUser
      authError = getUserError
    }

    if (authError || !user) {
      console.error('❌ [Cancel Subscription API] Não autenticado:', authError?.message)
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }
    
    console.log('✅ [Cancel Subscription API] Usuário autenticado:', user.id)

    // Pegar dados do body
    const body = await request.json()
    const { subscriptionId, immediately = false } = body

    if (!subscriptionId) {
      return NextResponse.json({ 
        error: 'subscriptionId é obrigatório' 
      }, { status: 400 })
    }

    // Verificar se a subscription pertence ao usuário
    const { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('id, stripe_subscription_id, organization_id')
      .eq('stripe_subscription_id', subscriptionId)
      .single()

    if (subError || !subscription) {
      return NextResponse.json({ 
        error: 'Subscription não encontrada' 
      }, { status: 404 })
    }

    // Verificar se usuário pertence à organização
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('organization_id')
      .eq('id', user.id)
      .single()

    if (userError || !userData || userData.organization_id !== subscription.organization_id) {
      return NextResponse.json({ 
        error: 'Sem permissão para cancelar esta subscription' 
      }, { status: 403 })
    }

    // Cancelar subscription no Stripe
    // Passar supabase client para a função usar o mesmo contexto de autenticação
    const canceledSubscription = await cancelSubscription(subscriptionId, immediately, supabase)

    return NextResponse.json({
      success: true,
      subscription: {
        id: canceledSubscription.id,
        status: canceledSubscription.status,
        cancel_at_period_end: canceledSubscription.cancel_at_period_end,
        canceled_at: canceledSubscription.canceled_at,
      },
      message: immediately 
        ? 'Assinatura cancelada imediatamente' 
        : 'Assinatura será cancelada no final do período atual',
    })
  } catch (error: any) {
    console.error('Erro na API de cancelar subscription:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao cancelar subscription' },
      { status: 500 }
    )
  }
}

// Manter outros métodos para compatibilidade
export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      success: true,
      message: 'API funcionando - Use POST para cancelar subscription',
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
