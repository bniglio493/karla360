/**
 * Sistema de Cache para Dashboards
 * 
 * Cacheia métricas de dashboard para melhorar performance
 * Usa cache em memória (Node.js Map) - pode ser migrado para Redis em produção
 */

interface CachedData<T> {
  data: T
  timestamp: number
  expiresAt: number
}

class DashboardCache {
  private cache: Map<string, CachedData<any>> = new Map()
  private readonly DEFAULT_TTL = 5 * 60 * 1000 // 5 minutos

  /**
   * Obtém dados do cache se ainda válidos
   */
  get<T>(key: string): T | null {
    const cached = this.cache.get(key)
    
    if (!cached) {
      return null
    }
    
    // Verificar se expirou
    if (Date.now() > cached.expiresAt) {
      this.cache.delete(key)
      return null
    }
    
    return cached.data as T
  }

  /**
   * Armazena dados no cache
   */
  set<T>(key: string, data: T, ttl?: number): void {
    const now = Date.now()
    const ttlMs = ttl || this.DEFAULT_TTL
    
    this.cache.set(key, {
      data,
      timestamp: now,
      expiresAt: now + ttlMs
    })
  }

  /**
   * Remove item do cache
   */
  delete(key: string): boolean {
    return this.cache.delete(key)
  }

  /**
   * Limpa todo o cache
   */
  clear(): void {
    this.cache.clear()
  }

  /**
   * Remove entradas expiradas (garbage collection)
   */
  cleanup(): number {
    const now = Date.now()
    let cleaned = 0
    
    for (const [key, cached] of this.cache.entries()) {
      if (now > cached.expiresAt) {
        this.cache.delete(key)
        cleaned++
      }
    }
    
    return cleaned
  }

  /**
   * Obtém estatísticas do cache
   */
  getStats() {
    const now = Date.now()
    let expired = 0
    let valid = 0
    
    for (const cached of this.cache.values()) {
      if (now > cached.expiresAt) {
        expired++
      } else {
        valid++
      }
    }
    
    return {
      total: this.cache.size,
      valid,
      expired,
      memoryUsage: this.estimateMemoryUsage()
    }
  }

  /**
   * Estima uso de memória (aproximado)
   */
  private estimateMemoryUsage(): string {
    const size = this.cache.size
    // Estimativa aproximada: 1KB por entrada
    const kb = size
    if (kb < 1024) {
      return `${kb} KB`
    }
    return `${(kb / 1024).toFixed(2)} MB`
  }
}

// Singleton instance
const dashboardCache = new DashboardCache()

// Limpar cache expirado a cada minuto
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const cleaned = dashboardCache.cleanup()
    if (cleaned > 0) {
      console.log(`🧹 Dashboard cache: removidas ${cleaned} entradas expiradas`)
    }
  }, 60 * 1000)
}

/**
 * Função helper para cachear métricas de dashboard
 */
export async function cachedDashboardMetrics<T>(
  key: string,
  fetchFn: () => Promise<T>,
  ttl?: number
): Promise<T> {
  // Tentar buscar do cache
  const cached = dashboardCache.get<T>(key)
  if (cached !== null) {
    return cached
  }
  
  // Buscar dados frescos
  const data = await fetchFn()
  
  // Armazenar no cache
  dashboardCache.set(key, data, ttl)
  
  return data
}

/**
 * Limpar cache de métricas específicas
 */
export function invalidateDashboardCache(organizationId?: string, userId?: string) {
  if (organizationId) {
    dashboardCache.delete(`dashboard:${organizationId}`)
    dashboardCache.delete(`metrics:${organizationId}`)
  }
  
  if (userId) {
    dashboardCache.delete(`user:${userId}`)
  }
  
  // Se nenhum parâmetro, limpar tudo
  if (!organizationId && !userId) {
    dashboardCache.clear()
  }
}

/**
 * Obter instância do cache (para estatísticas/debug)
 */
export function getDashboardCache() {
  return dashboardCache
}

export default dashboardCache

