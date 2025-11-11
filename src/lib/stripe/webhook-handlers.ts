/**
 * Stripe Webhook Handlers
 * Processar eventos do Stripe e sincronizar com Supabase
 */

import { createClient } from '@/lib/supabase/server'
import Stripe from 'stripe'

/**
 * Handler: customer.subscription.created
 * Quando uma subscription é criada
 */
export async function handleSubscriptionCreated(subscription: Stripe.Subscription) {
  console.log(`[Webhook] Subscription criada: ${subscription.id}`)

  try {
    const supabase = createClient()

    const metadata = subscription.metadata || {}
    const organizationId = metadata.organization_id || null

    await supabase.from('subscriptions').insert({
      organization_id: organizationId,
      stripe_subscription_id: subscription.id,
      stripe_customer_id: subscription.customer as string,
      status: subscription.status,
      plan_type: metadata.plan_type || 'UNKNOWN',
      price_id: subscription.items.data[0]?.price?.id || '',
      product_id: subscription.items.data[0]?.price?.product as string,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      cancel_at_period_end: subscription.cancel_at_period_end,
      trial_start: subscription.trial_start
        ? new Date(subscription.trial_start * 1000).toISOString()
        : null,
      trial_end: subscription.trial_end
        ? new Date(subscription.trial_end * 1000).toISOString()
        : null,
      metadata: metadata as any,
    })

    console.log(`[Webhook] Subscription salva no Supabase: ${subscription.id}`)
  } catch (error: any) {
    console.error('[Webhook] Erro ao processar subscription.created:', error)
    throw error
  }
}

/**
 * Handler: customer.subscription.updated
 * Quando uma subscription é atualizada
 */
export async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  console.log(`[Webhook] Subscription atualizada: ${subscription.id}`)

  try {
    const supabase = createClient()

    const metadata = subscription.metadata || {}

    await supabase
      .from('subscriptions')
      .update({
        status: subscription.status,
        price_id: subscription.items.data[0]?.price?.id || '',
        current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
        cancel_at_period_end: subscription.cancel_at_period_end,
        canceled_at: subscription.canceled_at
          ? new Date(subscription.canceled_at * 1000).toISOString()
          : null,
        metadata: metadata as any,
        updated_at: new Date().toISOString(),
      })
      .eq('stripe_subscription_id', subscription.id)

    console.log(`[Webhook] Subscription atualizada no Supabase: ${subscription.id}`)
  } catch (error: any) {
    console.error('[Webhook] Erro ao processar subscription.updated:', error)
    throw error
  }
}

/**
 * Handler: customer.subscription.deleted
 * Quando uma subscription é deletada/cancelada
 */
export async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  console.log(`[Webhook] Subscription deletada: ${subscription.id}`)

  try {
    const supabase = createClient()

    await supabase
      .from('subscriptions')
      .update({
        status: 'canceled',
        canceled_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('stripe_subscription_id', subscription.id)

    console.log(`[Webhook] Subscription marcada como cancelada no Supabase: ${subscription.id}`)
  } catch (error: any) {
    console.error('[Webhook] Erro ao processar subscription.deleted:', error)
    throw error
  }
}

/**
 * Handler: invoice.payment_succeeded
 * Quando um pagamento é bem-sucedido
 */
export async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  console.log(`[Webhook] Pagamento bem-sucedido: ${invoice.id}`)

  try {
    const supabase = createClient()

    // Buscar organization_id da subscription
    let organizationId = null
    if (invoice.subscription) {
      const { data } = await supabase
        .from('subscriptions')
        .select('organization_id')
        .eq('stripe_subscription_id', invoice.subscription as string)
        .single()

      organizationId = data?.organization_id || null
    }

    // Salvar ou atualizar invoice
    const { error } = await supabase.from('invoices').upsert(
      {
        stripe_invoice_id: invoice.id,
        organization_id: organizationId,
        subscription_id: invoice.subscription
          ? (
              await supabase
                .from('subscriptions')
                .select('id')
                .eq('stripe_subscription_id', invoice.subscription as string)
                .single()
            ).data?.id
          : null,
        stripe_customer_id: invoice.customer as string,
        amount_total: invoice.amount_due || 0,
        amount_paid: invoice.amount_paid || 0,
        amount_due: invoice.amount_remaining || 0,
        currency: invoice.currency || 'eur',
        status: invoice.status || 'paid',
        invoice_pdf: invoice.invoice_pdf || null,
        hosted_invoice_url: invoice.hosted_invoice_url || null,
        number: invoice.number || null,
        description: invoice.description || null,
        due_date: invoice.due_date ? new Date(invoice.due_date * 1000).toISOString() : null,
        paid_at: invoice.status_transitions?.paid_at
          ? new Date(invoice.status_transitions.paid_at * 1000).toISOString()
          : null,
        period_start: invoice.period_start
          ? new Date(invoice.period_start * 1000).toISOString()
          : null,
        period_end: invoice.period_end ? new Date(invoice.period_end * 1000).toISOString() : null,
      },
      { onConflict: 'stripe_invoice_id' }
    )

    if (error) {
      console.error('[Webhook] Erro ao salvar invoice:', error)
    }

    console.log(`[Webhook] Invoice salva no Supabase: ${invoice.id}`)
  } catch (error: any) {
    console.error('[Webhook] Erro ao processar invoice.payment_succeeded:', error)
    throw error
  }
}

/**
 * Handler: invoice.payment_failed
 * Quando um pagamento falha
 */
export async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  console.log(`[Webhook] Pagamento falhou: ${invoice.id}`)

  try {
    const supabase = createClient()

    // Atualizar subscription status se existir
    if (invoice.subscription) {
      await supabase
        .from('subscriptions')
        .update({
          status: 'past_due',
          updated_at: new Date().toISOString(),
        })
        .eq('stripe_subscription_id', invoice.subscription as string)
    }

    // Buscar organization_id da subscription
    let organizationId = null
    if (invoice.subscription) {
      const { data } = await supabase
        .from('subscriptions')
        .select('organization_id')
        .eq('stripe_subscription_id', invoice.subscription as string)
        .single()

      organizationId = data?.organization_id || null
    }

    // Salvar invoice
    await supabase.from('invoices').upsert(
      {
        stripe_invoice_id: invoice.id,
        organization_id: organizationId,
        subscription_id: invoice.subscription
          ? (
              await supabase
                .from('subscriptions')
                .select('id')
                .eq('stripe_subscription_id', invoice.subscription as string)
                .single()
            ).data?.id
          : null,
        stripe_customer_id: invoice.customer as string,
        amount_total: invoice.amount_due || 0,
        amount_paid: invoice.amount_paid || 0,
        amount_due: invoice.amount_remaining || 0,
        currency: invoice.currency || 'eur',
        status: 'open',
        invoice_pdf: invoice.invoice_pdf || null,
        hosted_invoice_url: invoice.hosted_invoice_url || null,
        number: invoice.number || null,
        due_date: invoice.due_date ? new Date(invoice.due_date * 1000).toISOString() : null,
      },
      { onConflict: 'stripe_invoice_id' }
    )

    console.log(`[Webhook] Pagamento falho registrado: ${invoice.id}`)

    // TODO: Enviar email de notificação para o cliente
  } catch (error: any) {
    console.error('[Webhook] Erro ao processar invoice.payment_failed:', error)
    throw error
  }
}

/**
 * Handler: invoice.upcoming
 * Notificação de invoice próxima (7 dias antes)
 */
export async function handleInvoiceUpcoming(invoice: Stripe.Invoice) {
  console.log(`[Webhook] Invoice próxima: ${invoice.id}`)

  try {
    // TODO: Enviar email de lembrete para o cliente
    console.log(`[Webhook] Lembrete de pagamento para customer: ${invoice.customer}`)
  } catch (error: any) {
    console.error('[Webhook] Erro ao processar invoice.upcoming:', error)
    throw error
  }
}

/**
 * Log de webhook no banco de dados
 */
export async function logWebhook(
  eventId: string,
  eventType: string,
  payload: any,
  status: 'success' | 'failed' | 'pending',
  errorMessage?: string,
  processingTime?: number
) {
  try {
    const supabase = createClient()

    await supabase.from('webhook_logs').insert({
      event_id: eventId,
      event_type: eventType,
      payload: payload,
      status,
      error_message: errorMessage || null,
      processing_time_ms: processingTime || null,
      processed_at: status !== 'pending' ? new Date().toISOString() : null,
    })
  } catch (error: any) {
    console.error('[Webhook] Erro ao salvar log:', error)
  }
}

