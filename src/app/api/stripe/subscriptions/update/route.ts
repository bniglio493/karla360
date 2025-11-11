import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { updateSubscription } from '@/lib/stripe/subscriptions'

/**
 * API Route: Atualizar Subscription (Upgrade/Downgrade)
 * PUT /api/stripe/subscriptions/update
 */
export async function PUT(request: NextRequest) {
  try {
    console.log('🔄 [Update Subscription API] Iniciando atualização...')
    
    // Em modo desenvolvimento, usar subscription-state (sem autenticação necessária)
    if (process.env.NODE_ENV === 'development' || 
        process.env.NEXT_PUBLIC_APP_URL?.includes('localhost')) {
      
      console.log('🔧 [Update Subscription API] Modo desenvolvimento - usando subscription-state')
      
      const body = await request.json()
      const { subscriptionId, priceId, planType } = body

      if (!priceId || !planType) {
        return NextResponse.json({ 
          error: 'priceId e planType são obrigatórios' 
        }, { status: 400 })
      }

      // Usar subscription-state para atualizar (mesmo padrão do create-direct)
      const { updateActivePlan } = await import('@/lib/subscription-state')
      const updatedPlan = updateActivePlan(planType, priceId)
      
      console.log('✅ [Update Subscription API] Plano atualizado via subscription-state:', updatedPlan.plan_type)

      return NextResponse.json({
        success: true,
        subscription: {
          id: subscriptionId || `sub_${Date.now()}`,
          status: 'active',
          plan_type: planType,
          price_id: priceId,
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          cancel_at_period_end: false,
        },
        message: 'Plano atualizado com sucesso (modo desenvolvimento)',
      })
    }
    
    // Modo produção - usar autenticação real
    const allCookies = request.cookies.getAll()
    console.log('🍪 [Update Subscription API] Cookies recebidos:', allCookies.length)
    
    const supabase = await createClient()

    // Verificar autenticação
    console.log('🔍 [Update Subscription API] Verificando autenticação...')
    
    // Tentar getSession primeiro (mais confiável)
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    console.log('🔍 [Update Subscription API] Session:', {
      hasSession: !!session,
      hasUser: !!session?.user,
      userId: session?.user?.id,
      sessionError: sessionError?.message
    })
    
    // Se session não funcionou, tentar getUser
    let user = session?.user
    let authError = sessionError
    
    if (!user) {
      const {
        data: { user: userFromGetUser },
        error: getUserError,
      } = await supabase.auth.getUser()

      user = userFromGetUser
      authError = getUserError
      
      console.log('🔍 [Update Subscription API] getUser result:', {
        hasUser: !!user,
        userId: user?.id,
        getUserError: getUserError?.message
      })
    }

    if (authError || !user) {
      console.error('❌ [Update Subscription API] Não autenticado:', {
        sessionError: sessionError?.message,
        getUserError: authError?.message,
        hasCookies: allCookies.length > 0,
        supabaseCookies: allCookies.filter(c => c.name.startsWith('sb-')).length
      })
      return NextResponse.json({ 
        error: 'Não autenticado',
        debug: {
          cookiesCount: allCookies.length,
          supabaseCookiesCount: allCookies.filter(c => c.name.startsWith('sb-')).length
        }
      }, { status: 401 })
    }

    // Pegar dados do body
    const body = await request.json()
    const { subscriptionId, priceId, planType } = body

    if (!subscriptionId) {
      return NextResponse.json({ 
        error: 'subscriptionId é obrigatório' 
      }, { status: 400 })
    }

    if (!priceId) {
      return NextResponse.json({ 
        error: 'priceId é obrigatório' 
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
        error: 'Sem permissão para atualizar esta subscription' 
      }, { status: 403 })
    }

    // Atualizar subscription no Stripe
    // Passar supabase client para a função usar o mesmo contexto de autenticação
    const updatedSubscription = await updateSubscription({
      subscriptionId,
      priceId,
      metadata: planType ? { plan_type: planType } : undefined,
      supabaseClient: supabase, // Passar client com contexto do usuário autenticado
    })

    return NextResponse.json({
      success: true,
      subscription: {
        id: updatedSubscription.id,
        status: updatedSubscription.status,
        current_period_start: updatedSubscription.current_period_start,
        current_period_end: updatedSubscription.current_period_end,
        cancel_at_period_end: updatedSubscription.cancel_at_period_end,
      },
      message: 'Plano atualizado com sucesso',
    })
  } catch (error: any) {
    console.error('Erro na API de atualizar subscription:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao atualizar subscription' },
      { status: 500 }
    )
  }
}

// Manter outros métodos para compatibilidade
export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      success: true,
      message: 'API funcionando - Use PUT para atualizar subscription',
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  // POST também pode ser usado para atualizar (compatibilidade)
  return PUT(request)
}
