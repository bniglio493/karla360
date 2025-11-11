/**
 * Stripe Client
 * Configuração do cliente Stripe para uso no backend
 */

import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY não está configurada no .env.local')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
  typescript: true,
})

// Tipo helper para metadata do Stripe
export type StripeMetadata = {
  user_id?: string
  organization_id?: string
  plan_type?: string
  [key: string]: string | undefined
}
