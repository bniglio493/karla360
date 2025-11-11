/**
 * API Route: Stripe Webhooks
 * POST /api/webhooks/stripe
 * 
 * Recebe eventos do Stripe e sincroniza com o banco de dados
 */

import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe/client'
import {
  handleSubscriptionCreated,
  handleSubscriptionUpdated,
  handleSubscriptionDeleted,
  handleInvoicePaymentSucceeded,
  handleInvoicePaymentFailed,
  handleInvoiceUpcoming,
  logWebhook,
} from '@/lib/stripe/webhook-handlers'
import Stripe from 'stripe'

// Desabilitar body parser do Next.js para webhooks
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    console.error('[Webhook] Signature ausente')
    return NextResponse.json({ error: 'Signature ausente' }, { status: 400 })
  }

  // Pegar webhook secret do environment
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!webhookSecret) {
    console.error('[Webhook] STRIPE_WEBHOOK_SECRET não configurado')
    return NextResponse.json({ error: 'Webhook secret não configurado' }, { status: 500 })
  }

  let event: Stripe.Event

  try {
    // Pegar raw body
    const body = await request.text()

    // Verificar signature do Stripe
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (error: any) {
    console.error('[Webhook] Erro ao verificar signature:', error.message)
    return NextResponse.json(
      { error: `Webhook signature inválida: ${error.message}` },
      { status: 400 }
    )
  }

  console.log(`[Webhook] Evento recebido: ${event.type} (${event.id})`)

  try {
    // Processar evento baseado no tipo
    switch (event.type) {
      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object as Stripe.Subscription)
        break

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription)
        break

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription)
        break

      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice)
        break

      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice)
        break

      case 'invoice.upcoming':
        await handleInvoiceUpcoming(event.data.object as Stripe.Invoice)
        break

      default:
        console.log(`[Webhook] Evento não processado: ${event.type}`)
    }

    // Log de sucesso
    const processingTime = Date.now() - startTime
    await logWebhook(event.id, event.type, event.data.object, 'success', undefined, processingTime)

    console.log(`[Webhook] Evento processado com sucesso: ${event.type} (${processingTime}ms)`)

    return NextResponse.json({ received: true, event_id: event.id })
  } catch (error: any) {
    // Log de erro
    const processingTime = Date.now() - startTime
    await logWebhook(event.id, event.type, event.data.object, 'failed', error.message, processingTime)

    console.error('[Webhook] Erro ao processar evento:', error)

    // Retornar 500 para o Stripe tentar novamente
    return NextResponse.json(
      { error: 'Erro ao processar webhook', details: error.message },
      { status: 500 }
    )
  }
}

// Não permitir outros métodos
export async function GET() {
  return NextResponse.json({ error: 'Método não permitido' }, { status: 405 })
}

export async function PUT() {
  return NextResponse.json({ error: 'Método não permitido' }, { status: 405 })
}

export async function DELETE() {
  return NextResponse.json({ error: 'Método não permitido' }, { status: 405 })
}
