// ============================================
// GERENCIADOR DE CONECTORES DE PORTALS
// ============================================

import { 
  PortalType, 
  PortalCredentials, 
  PortalProperty, 
  PortalSyncResult, 
  PortalOperation,
  PORTAL_CONFIGS 
} from './types'
import { BasePortalConnector } from './base-connector'
import { ZAPConnector } from './connectors/zap-connector'
import { IdealistaConnector } from './connectors/idealista-connector'

export class PortalManager {
  private connectors: Map<PortalType, BasePortalConnector> = new Map()
  private credentials: Map<PortalType, PortalCredentials> = new Map()

  // ============================================
  // CONFIGURAÇÃO DE CONECTORS
  // ============================================

  async addConnector(portalType: PortalType, credentials: PortalCredentials): Promise<boolean> {
    try {
      const connector = this.createConnector(portalType, credentials)
      const isAuthenticated = await connector.authenticate()
      
      if (isAuthenticated) {
        this.connectors.set(portalType, connector)
        this.credentials.set(portalType, credentials)
        console.log(`✅ Conector ${portalType} configurado com sucesso`)
        return true
      } else {
        console.error(`❌ Falha na autenticação do conector ${portalType}`)
        return false
      }
    } catch (error) {
      console.error(`❌ Erro ao configurar conector ${portalType}:`, error)
      return false
    }
  }

  removeConnector(portalType: PortalType): void {
    this.connectors.delete(portalType)
    this.credentials.delete(portalType)
    console.log(`🗑️ Conector ${portalType} removido`)
  }

  getConnector(portalType: PortalType): BasePortalConnector | undefined {
    return this.connectors.get(portalType)
  }

  getAvailableConnectors(): PortalType[] {
    return Array.from(this.connectors.keys())
  }

  // ============================================
  // OPERAÇÕES DE PROPRIEDADES
  // ============================================

  async listProperties(portalTypes?: PortalType[], filters?: any): Promise<Map<PortalType, PortalProperty[]>> {
    const results = new Map<PortalType, PortalProperty[]>()
    
    const portalsToQuery = portalTypes || this.getAvailableConnectors()
    
    for (const portalType of portalsToQuery) {
      const connector = this.connectors.get(portalType)
      if (connector) {
        try {
          const properties = await connector.listProperties(filters)
          results.set(portalType, properties)
        } catch (error) {
          console.error(`Erro ao listar propriedades do ${portalType}:`, error)
          results.set(portalType, [])
        }
      }
    }
    
    return results
  }

  async createProperty(portalType: PortalType, property: PortalProperty): Promise<PortalSyncResult> {
    const connector = this.connectors.get(portalType)
    if (!connector) {
      return {
        success: false,
        operation: 'create',
        error: `Conector ${portalType} não encontrado`
      }
    }

    if (!connector.isOperationSupported('create')) {
      return {
        success: false,
        operation: 'create',
        error: `Operação 'create' não suportada pelo ${portalType}`
      }
    }

    return await connector.createProperty(property)
  }

  async updateProperty(portalType: PortalType, portalId: string, property: PortalProperty): Promise<PortalSyncResult> {
    const connector = this.connectors.get(portalType)
    if (!connector) {
      return {
        success: false,
        operation: 'update',
        error: `Conector ${portalType} não encontrado`
      }
    }

    if (!connector.isOperationSupported('update')) {
      return {
        success: false,
        operation: 'update',
        error: `Operação 'update' não suportada pelo ${portalType}`
      }
    }

    return await connector.updateProperty(portalId, property)
  }

  async deleteProperty(portalType: PortalType, portalId: string): Promise<PortalSyncResult> {
    const connector = this.connectors.get(portalType)
    if (!connector) {
      return {
        success: false,
        operation: 'delete',
        error: `Conector ${portalType} não encontrado`
      }
    }

    if (!connector.isOperationSupported('delete')) {
      return {
        success: false,
        operation: 'delete',
        error: `Operação 'delete' não suportada pelo ${portalType}`
      }
    }

    return await connector.deleteProperty(portalId)
  }

  async syncProperty(portalType: PortalType, karlaId: string, portalId: string): Promise<PortalSyncResult> {
    const connector = this.connectors.get(portalType)
    if (!connector) {
      return {
        success: false,
        operation: 'sync',
        error: `Conector ${portalType} não encontrado`
      }
    }

    if (!connector.isOperationSupported('sync')) {
      return {
        success: false,
        operation: 'sync',
        error: `Operação 'sync' não suportada pelo ${portalType}`
      }
    }

    return await connector.syncProperty(karlaId, portalId)
  }

  // ============================================
  // SINCRONIZAÇÃO EM MASSA
  // ============================================

  async syncAllProperties(karlaProperties: PortalProperty[]): Promise<Map<PortalType, PortalSyncResult[]>> {
    const results = new Map<PortalType, PortalSyncResult[]>()
    
    for (const [portalType, connector] of this.connectors) {
      const portalResults: PortalSyncResult[] = []
      
      for (const property of karlaProperties) {
        try {
          let result: PortalSyncResult
          
          if (property.portalId) {
            // Propriedade já existe no portal - atualizar
            result = await connector.updateProperty(property.portalId, property)
          } else {
            // Propriedade nova - criar
            result = await connector.createProperty(property)
          }
          
          portalResults.push(result)
        } catch (error) {
          portalResults.push({
            success: false,
            operation: 'sync',
            error: error.message
          })
        }
      }
      
      results.set(portalType, portalResults)
    }
    
    return results
  }

  // ============================================
  // MONITORAMENTO E STATUS
  // ============================================

  getConnectorStatus(): Map<PortalType, any> {
    const status = new Map<PortalType, any>()
    
    for (const [portalType, connector] of this.connectors) {
      const config = connector.getConfig()
      const rateLimitStatus = connector.getRateLimitStatus()
      
      status.set(portalType, {
        name: config.name,
        country: config.country,
        isConnected: true,
        rateLimit: rateLimitStatus,
        supportedOperations: config.supportedOperations,
        lastActivity: new Date()
      })
    }
    
    return status
  }

  async testAllConnections(): Promise<Map<PortalType, boolean>> {
    const results = new Map<PortalType, boolean>()
    
    for (const [portalType, connector] of this.connectors) {
      try {
        const isAuthenticated = await connector.authenticate()
        results.set(portalType, isAuthenticated)
      } catch (error) {
        console.error(`Erro ao testar conexão ${portalType}:`, error)
        results.set(portalType, false)
      }
    }
    
    return results
  }

  // ============================================
  // MÉTODOS PRIVADOS
  // ============================================

  private createConnector(portalType: PortalType, credentials: PortalCredentials): BasePortalConnector {
    switch (portalType) {
      case 'zap':
        return new ZAPConnector(portalType, credentials)
      case 'idealista':
        return new IdealistaConnector(portalType, credentials)
      // Adicionar outros conectores conforme necessário
      default:
        throw new Error(`Conector não implementado: ${portalType}`)
    }
  }

  // ============================================
  // MÉTODOS DE CONFIGURAÇÃO
  // ============================================

  getCredentials(portalType: PortalType): PortalCredentials | undefined {
    return this.credentials.get(portalType)
  }

  updateCredentials(portalType: PortalType, credentials: Partial<PortalCredentials>): boolean {
    const existingCredentials = this.credentials.get(portalType)
    if (!existingCredentials) {
      return false
    }

    const updatedCredentials = { ...existingCredentials, ...credentials }
    this.credentials.set(portalType, updatedCredentials)

    // Atualizar conector existente
    const connector = this.connectors.get(portalType)
    if (connector) {
      connector.updateCredentials(updatedCredentials)
    }

    return true
  }

  // ============================================
  // MÉTODOS DE UTILIDADE
  // ============================================

  getSupportedPortals(): PortalType[] {
    return Object.keys(PORTAL_CONFIGS) as PortalType[]
  }

  getPortalConfig(portalType: PortalType) {
    return PORTAL_CONFIGS[portalType]
  }

  isPortalSupported(portalType: PortalType): boolean {
    return portalType in PORTAL_CONFIGS
  }
}
