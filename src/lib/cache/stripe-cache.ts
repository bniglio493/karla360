/**
 * Cache para dados do Stripe (planos, produtos, preços)
 * 
 * Estes dados mudam raramente, então faz sentido cachear
 */

import dashboardCache from './dashboard-cache'

const STRIPE_CACHE_TTL = 30 * 60 * 1000 // 30 minutos

/**
 * Cacheia lista de planos Stripe
 */
export async function cachedStripePlans<T>(
  fetchFn: () => Promise<T>
): Promise<T> {
  return dashboardCache.get('stripe:plans') || await (async () => {
    const data = await fetchFn()
    dashboardCache.set('stripe:plans', data, STRIPE_CACHE_TTL)
    return data
  })()
}

/**
 * Cacheia configurações de produtos Stripe
 */
export async function cachedStripeProducts<T>(
  fetchFn: () => Promise<T>
): Promise<T> {
  return dashboardCache.get('stripe:products') || await (async () => {
    const data = await fetchFn()
    dashboardCache.set('stripe:products', data, STRIPE_CACHE_TTL)
    return data
  })()
}

/**
 * Limpar cache do Stripe
 */
export function invalidateStripeCache() {
  dashboardCache.delete('stripe:plans')
  dashboardCache.delete('stripe:products')
  dashboardCache.delete('stripe:prices')
}

