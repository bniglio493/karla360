/**
 * Stripe Subscription Management
 * Funções para criar, atualizar e gerenciar subscriptions no Stripe
 */

import { stripe, StripeMetadata } from './client'
import { createClient } from '@/lib/supabase/server'
import { getCustomerByUserId } from './customers'

export interface CreateSubscriptionParams {
  userId: string
  priceId: string
  metadata?: StripeMetadata
}

export interface UpdateSubscriptionParams {
  subscriptionId: string
  priceId?: string
  metadata?: StripeMetadata
  supabaseClient?: any // Optional Supabase client (para uso em API routes)
}

/**
 * Criar subscription no Stripe e sincronizar com Supabase
 */
export async function createSubscription(params: CreateSubscriptionParams) {
  const { userId, priceId, metadata = {} } = params

  try {
    const supabase = createClient()

    // Buscar customer do usuário
    const customer = await getCustomerByUserId(userId)
    if (!customer) {
      throw new Error('Customer não encontrado. Crie um customer primeiro.')
    }

    // Buscar organização do usuário
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('organization_id')
      .eq('id', userId)
      .single()

    if (userError || !userData) {
      throw new Error('Usuário não encontrado')
    }

    // Criar subscription no Stripe
    const subscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      payment_settings: { save_default_payment_method: 'on_subscription' },
      expand: ['latest_invoice.payment_intent'],
      metadata: {
        user_id: userId,
        organization_id: userData.organization_id || '',
        ...metadata,
      },
    })

    console.log(`Subscription criada no Stripe: ${subscription.id}`)

    // Salvar subscription no Supabase
    const { error: insertError } = await supabase.from('subscriptions').insert({
      organization_id: userData.organization_id,
      stripe_subscription_id: subscription.id,
      stripe_customer_id: customer.id,
      status: subscription.status,
      plan_type: metadata.plan_type || 'UNKNOWN',
      price_id: priceId,
      product_id: subscription.items.data[0]?.price?.product as string,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      cancel_at_period_end: subscription.cancel_at_period_end,
      metadata: metadata as any,
    })

    if (insertError) {
      console.error('Erro ao salvar subscription no Supabase:', insertError)
      // Não falhamos aqui, pois a subscription foi criada no Stripe
    }

    return subscription
  } catch (error: any) {
    console.error('Erro ao criar subscription:', error)
    throw new Error(`Falha ao criar subscription: ${error.message}`)
  }
}

/**
 * Atualizar subscription no Stripe
 */
export async function updateSubscription(params: UpdateSubscriptionParams) {
  const { subscriptionId, priceId, metadata, supabaseClient } = params

  try {
    const updateData: any = {}

    if (priceId) {
      // Para mudar o preço, precisamos atualizar os items
      const subscription = await stripe.subscriptions.retrieve(subscriptionId)
      updateData.items = [
        {
          id: subscription.items.data[0].id,
          price: priceId,
        },
      ]
    }

    if (metadata) {
      updateData.metadata = metadata
    }

    const subscription = await stripe.subscriptions.update(subscriptionId, updateData)

    console.log(`Subscription atualizada no Stripe: ${subscription.id}`)

    // Atualizar no Supabase
    // Se supabaseClient foi passado (de API route), usar ele
    // Senão, usar createServiceClient para bypassar RLS
    let supabase
    if (supabaseClient) {
      supabase = supabaseClient
    } else {
      const { createServiceClient } = await import('@/lib/supabase/server')
      supabase = createServiceClient()
    }
    const updatePayload: any = {
      status: subscription.status,
      price_id: subscription.items.data[0]?.price?.id,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      cancel_at_period_end: subscription.cancel_at_period_end,
      updated_at: new Date().toISOString(),
    }

    // Atualizar metadata se fornecida
    if (metadata) {
      updatePayload.metadata = metadata
      // Se metadata contém plan_type, atualizar também o campo plan_type diretamente
      if (metadata.plan_type) {
        updatePayload.plan_type = metadata.plan_type
      }
    }

    const { error } = await supabase
      .from('subscriptions')
      .update(updatePayload)
      .eq('stripe_subscription_id', subscriptionId)

    if (error) {
      console.error('Erro ao atualizar subscription no Supabase:', error)
    }

    return subscription
  } catch (error: any) {
    console.error('Erro ao atualizar subscription:', error)
    throw new Error(`Falha ao atualizar subscription: ${error.message}`)
  }
}

/**
 * Cancelar subscription (no final do período)
 */
export async function cancelSubscription(subscriptionId: string, immediately = false, supabaseClient?: any) {
  try {
    let subscription

    if (immediately) {
      // Cancelar imediatamente
      subscription = await stripe.subscriptions.cancel(subscriptionId)
    } else {
      // Cancelar no final do período
      subscription = await stripe.subscriptions.update(subscriptionId, {
        cancel_at_period_end: true,
      })
    }

    console.log(`Subscription cancelada: ${subscription.id}`)

    // Atualizar no Supabase
    // Se supabaseClient foi passado (de API route), usar ele
    // Senão, usar createServiceClient para bypassar RLS
    let supabase
    if (supabaseClient) {
      supabase = supabaseClient
    } else {
      const { createServiceClient } = await import('@/lib/supabase/server')
      supabase = createServiceClient()
    }
    const { error } = await supabase
      .from('subscriptions')
      .update({
        status: subscription.status,
        cancel_at_period_end: subscription.cancel_at_period_end,
        canceled_at: subscription.canceled_at
          ? new Date(subscription.canceled_at * 1000).toISOString()
          : null,
        updated_at: new Date().toISOString(),
      })
      .eq('stripe_subscription_id', subscriptionId)

    if (error) {
      console.error('Erro ao atualizar status no Supabase:', error)
    }

    return subscription
  } catch (error: any) {
    console.error('Erro ao cancelar subscription:', error)
    throw new Error(`Falha ao cancelar subscription: ${error.message}`)
  }
}

/**
 * Reativar subscription cancelada
 */
export async function reactivateSubscription(subscriptionId: string) {
  try {
    const subscription = await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: false,
    })

    console.log(`Subscription reativada: ${subscription.id}`)

    // Atualizar no Supabase
    const supabase = createClient()
    const { error } = await supabase
      .from('subscriptions')
      .update({
        status: subscription.status,
        cancel_at_period_end: false,
        updated_at: new Date().toISOString(),
      })
      .eq('stripe_subscription_id', subscriptionId)

    if (error) {
      console.error('Erro ao atualizar status no Supabase:', error)
    }

    return subscription
  } catch (error: any) {
    console.error('Erro ao reativar subscription:', error)
    throw new Error(`Falha ao reativar subscription: ${error.message}`)
  }
}

/**
 * Buscar subscriptions do usuário
 */
export async function getUserSubscriptions(userId: string) {
  try {
    const supabase = createClient()

    // Buscar organização do usuário
    const { data: userData } = await supabase
      .from('users')
      .select('organization_id')
      .eq('id', userId)
      .single()

    if (!userData?.organization_id) {
      return []
    }

    // Buscar subscriptions da organização
    const { data: subscriptions, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('organization_id', userData.organization_id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Erro ao buscar subscriptions:', error)
      return []
    }

    return subscriptions || []
  } catch (error: any) {
    console.error('Erro ao buscar subscriptions do usuário:', error)
    return []
  }
}

/**
 * Buscar subscription ativa do usuário
 */
export async function getActiveSubscription(userId: string) {
  try {
    const subscriptions = await getUserSubscriptions(userId)
    return subscriptions.find((sub) => sub.status === 'active') || null
  } catch (error: any) {
    console.error('Erro ao buscar subscription ativa:', error)
    return null
  }
}

/**
 * Buscar subscription do Stripe por ID
 */
export async function getSubscriptionById(subscriptionId: string) {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
      expand: ['latest_invoice', 'customer', 'default_payment_method'],
    })

    return subscription
  } catch (error: any) {
    console.error('Erro ao buscar subscription:', error)
    return null
  }
}

