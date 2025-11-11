// ============================================
// CONECTOR BASE PARA PORTALS IMOBILIÁRIOS
// ============================================

import { 
  PortalType, 
  PortalConfig, 
  PortalCredentials, 
  PortalProperty, 
  PortalSyncResult, 
  PortalOperation,
  PORTAL_CONFIGS 
} from './types'

export abstract class BasePortalConnector {
  protected config: PortalConfig
  protected credentials: PortalCredentials
  protected rateLimitTracker: Map<string, number[]> = new Map()

  constructor(portalType: PortalType, credentials: PortalCredentials) {
    this.config = PORTAL_CONFIGS[portalType]
    this.credentials = credentials
  }

  // ============================================
  // MÉTODOS ABSTRATOS (implementar em cada portal)
  // ============================================

  abstract authenticate(): Promise<boolean>
  abstract listProperties(filters?: any): Promise<PortalProperty[]>
  abstract createProperty(property: PortalProperty): Promise<PortalSyncResult>
  abstract updateProperty(portalId: string, property: PortalProperty): Promise<PortalSyncResult>
  abstract deleteProperty(portalId: string): Promise<PortalSyncResult>
  abstract syncProperty(karlaId: string, portalId: string): Promise<PortalSyncResult>

  // ============================================
  // MÉTODOS COMUNS
  // ============================================

  protected async makeRequest(
    endpoint: string, 
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
    data?: any
  ): Promise<any> {
    // Verificar rate limit
    await this.checkRateLimit()

    const url = `${this.config.apiUrl}${endpoint}`
    const headers = await this.getAuthHeaders()

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      },
      body: data ? JSON.stringify(data) : undefined
    })

    if (!response.ok) {
      throw new Error(`Portal ${this.config.name} API error: ${response.status} ${response.statusText}`)
    }

    return response.json()
  }

  protected async getAuthHeaders(): Promise<Record<string, string>> {
    switch (this.config.authType) {
      case 'api_key':
        return {
          'Authorization': `Bearer ${this.credentials.apiKey}`,
          'X-API-Key': this.credentials.apiKey!
        }
      
      case 'oauth':
        if (!this.credentials.accessToken) {
          throw new Error('Access token required for OAuth authentication')
        }
        return {
          'Authorization': `Bearer ${this.credentials.accessToken}`
        }
      
      case 'basic':
        const credentials = btoa(`${this.credentials.username}:${this.credentials.password}`)
        return {
          'Authorization': `Basic ${credentials}`
        }
      
      default:
        throw new Error(`Unsupported auth type: ${this.config.authType}`)
    }
  }

  protected async checkRateLimit(): Promise<void> {
    const now = Date.now()
    const windowMs = this.getRateLimitWindowMs()
    const key = this.config.type

    if (!this.rateLimitTracker.has(key)) {
      this.rateLimitTracker.set(key, [])
    }

    const requests = this.rateLimitTracker.get(key)!
    
    // Remove requests outside the window
    const validRequests = requests.filter(time => now - time < windowMs)
    this.rateLimitTracker.set(key, validRequests)

    // Check if we're at the limit
    if (validRequests.length >= this.config.rateLimit.requests) {
      const oldestRequest = Math.min(...validRequests)
      const waitTime = windowMs - (now - oldestRequest)
      
      if (waitTime > 0) {
        console.log(`Rate limit reached for ${this.config.name}. Waiting ${waitTime}ms...`)
        await new Promise(resolve => setTimeout(resolve, waitTime))
      }
    }

    // Add current request
    validRequests.push(now)
    this.rateLimitTracker.set(key, validRequests)
  }

  protected getRateLimitWindowMs(): number {
    switch (this.config.rateLimit.per) {
      case 'minute': return 60 * 1000
      case 'hour': return 60 * 60 * 1000
      case 'day': return 24 * 60 * 60 * 1000
      default: return 60 * 1000
    }
  }

  // ============================================
  // UTILITÁRIOS
  // ============================================

  protected mapToPortalFormat(property: PortalProperty): any {
    // Implementação específica em cada conector
    return property
  }

  protected mapFromPortalFormat(portalData: any): PortalProperty {
    // Implementação específica em cada conector
    return portalData
  }

  protected validateProperty(property: PortalProperty): string[] {
    const errors: string[] = []
    
    if (!property.title) errors.push('Title is required')
    if (!property.type) errors.push('Type is required')
    if (!property.purpose) errors.push('Purpose is required')
    if (!property.city) errors.push('City is required')
    if (!property.state) errors.push('State is required')
    
    if (property.purpose === 'sale' && !property.salePrice) {
      errors.push('Sale price is required for sale properties')
    }
    
    if (property.purpose === 'rent' && !property.rentPrice) {
      errors.push('Rent price is required for rent properties')
    }
    
    if (property.purpose === 'both' && !property.salePrice && !property.rentPrice) {
      errors.push('At least one price (sale or rent) is required')
    }
    
    return errors
  }

  protected createSyncResult(
    success: boolean,
    operation: PortalOperation,
    portalId?: string,
    karlaId?: string,
    error?: string
  ): PortalSyncResult {
    return {
      success,
      portalId,
      karlaId,
      operation,
      error
    }
  }

  // ============================================
  // MÉTODOS DE CONFIGURAÇÃO
  // ============================================

  getConfig(): PortalConfig {
    return this.config
  }

  getCredentials(): PortalCredentials {
    return this.credentials
  }

  updateCredentials(credentials: Partial<PortalCredentials>): void {
    this.credentials = { ...this.credentials, ...credentials }
  }

  // ============================================
  // MÉTODOS DE MONITORAMENTO
  // ============================================

  getRateLimitStatus(): { used: number; limit: number; resetTime: Date } {
    const key = this.config.type
    const requests = this.rateLimitTracker.get(key) || []
    const now = Date.now()
    const windowMs = this.getRateLimitWindowMs()
    
    const validRequests = requests.filter(time => now - time < windowMs)
    const oldestRequest = validRequests.length > 0 ? Math.min(...validRequests) : now
    
    return {
      used: validRequests.length,
      limit: this.config.rateLimit.requests,
      resetTime: new Date(oldestRequest + windowMs)
    }
  }

  isOperationSupported(operation: PortalOperation): boolean {
    return this.config.supportedOperations.includes(operation)
  }
}
