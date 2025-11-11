export interface BillingPlan {
  id: string
  name: string
  description: string
  price: number
  currency: string
  interval: 'month' | 'year'
  features: string[]
  limits: {
    users: number | null
    messages: number | null
    aiTokens: number | null
    automationRuns: number | null
  }
  stripePriceId: string
  isPopular?: boolean
}

export interface Subscription {
  id: string
  organizationId: string
  stripeSubscriptionId: string
  stripeCustomerId: string
  planId: string
  status: 'active' | 'canceled' | 'past_due' | 'unpaid' | 'trialing'
  currentPeriodStart: Date
  currentPeriodEnd: Date
  cancelAtPeriodEnd: boolean
  canceledAt: Date | null
  trialStart: Date | null
  trialEnd: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface UsageRecord {
  id: string
  organizationId: string
  subscriptionId: string
  metric: 'messages' | 'automation_runs'
  quantity: number
  timestamp: Date
  metadata?: Record<string, any>
}

export interface CreditWallet {
  id: string
  organizationId: string
  balance: number
  currency: string
  lastUpdated: Date
}

export interface CreditTransaction {
  id: string
  organizationId: string
  type: 'debit' | 'credit' | 'refund'
  amount: number
  description: string
  metadata?: Record<string, any>
  createdAt: Date
}

export interface BillingEvent {
  id: string
  organizationId: string
  type: 'subscription_created' | 'subscription_updated' | 'subscription_canceled' | 'payment_succeeded' | 'payment_failed' | 'usage_exceeded'
  data: Record<string, any>
  createdAt: Date
}

export interface Invoice {
  id: string
  organizationId: string
  stripeInvoiceId: string
  amount: number
  currency: string
  status: 'draft' | 'open' | 'paid' | 'void' | 'uncollectible'
  dueDate: Date
  paidAt: Date | null
  createdAt: Date
  lineItems: InvoiceLineItem[]
}

export interface InvoiceLineItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  amount: number
  currency: string
}

