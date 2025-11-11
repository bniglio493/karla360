import Stripe from 'stripe'

const stripeSecretKey = process.env.STRIPE_SECRET_KEY!

export const stripe = new Stripe(stripeSecretKey, {
  apiVersion: '2023-10-16',
  typescript: true,
})

export const STRIPE_CONFIG = {
  plans: {
    starter: {
      name: 'Starter',
      description: 'Perfeito para corretores individuais',
      priceId: process.env.STRIPE_STARTER_PRICE_ID!,
      features: [
        'Até 5 usuários',
        '1.000 mensagens/mês',
        'WhatsApp Cloud',
        'CRM básico',
        'Relatórios básicos',
        'Suporte por email',
      ],
    },
    pro: {
      name: 'Pro',
      description: 'Ideal para pequenas imobiliárias',
      priceId: process.env.STRIPE_PRO_PRICE_ID!,
      features: [
        'Até 25 usuários',
        '10.000 mensagens/mês',
        'WhatsApp + Instagram + Email',
        'CRM completo',
        'Analytics avançados',
        'Coach IA',
        'Gamificação',
        'Suporte prioritário',
      ],
    },
    enterprise: {
      name: 'Enterprise',
      description: 'Para grandes operações',
      priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID!,
      features: [
        'Usuários ilimitados',
        'Mensagens ilimitadas',
        'Todos os canais',
        'CRM + Pipeline IA',
        'Analytics + CAPI',
        'Coach IA avançado',
        'Gamificação completa',
        'Owner Console',
        'Suporte dedicado',
        'SLA 99.9%',
      ],
    },
  },
  currencies: {
    BRL: 'brl',
    USD: 'usd',
    EUR: 'eur',
  },
  webhookEvents: [
    'customer.subscription.created',
    'customer.subscription.updated',
    'customer.subscription.deleted',
    'invoice.payment_succeeded',
    'invoice.payment_failed',
    'customer.subscription.trial_will_end',
  ],
} as const

export type StripePlan = keyof typeof STRIPE_CONFIG.plans
export type StripeCurrency = keyof typeof STRIPE_CONFIG.currencies

