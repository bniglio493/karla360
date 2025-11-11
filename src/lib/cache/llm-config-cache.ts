/**
 * Cache para configurações de LLM (OpenAI, Anthropic, Google AI)
 * 
 * Configurações mudam raramente, então faz sentido cachear
 */

import dashboardCache from './dashboard-cache'

const LLM_CACHE_TTL = 10 * 60 * 1000 // 10 minutos

/**
 * Cacheia configuração de LLM para uma organização
 */
export async function cachedLLMConfig<T>(
  organizationId: string,
  fetchFn: () => Promise<T>
): Promise<T> {
  const key = `llm:config:${organizationId}`
  
  return dashboardCache.get<T>(key) || await (async () => {
    const data = await fetchFn()
    dashboardCache.set(key, data, LLM_CACHE_TTL)
    return data
  })()
}

/**
 * Cacheia lista de provedores LLM disponíveis
 */
export async function cachedLLMProviders<T>(
  fetchFn: () => Promise<T>
): Promise<T> {
  return dashboardCache.get('llm:providers') || await (async () => {
    const data = await fetchFn()
    dashboardCache.set('llm:providers', data, LLM_CACHE_TTL)
    return data
  })()
}

/**
 * Limpar cache de LLM
 */
export function invalidateLLMCache(organizationId?: string) {
  if (organizationId) {
    dashboardCache.delete(`llm:config:${organizationId}`)
  } else {
    // Limpar todos os caches de LLM
    for (const key of dashboardCache['cache'].keys()) {
      if (key.startsWith('llm:')) {
        dashboardCache.delete(key)
      }
    }
  }
}

