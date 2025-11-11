// ============================================
// CONECTOR ZAP IMÓVEIS (BRASIL)
// ============================================

import { BasePortalConnector } from '../base-connector'
import { PortalProperty, PortalSyncResult, PortalOperation, PORTAL_MAPPINGS } from '../types'

export class ZAPConnector extends BasePortalConnector {
  private readonly mapping = PORTAL_MAPPINGS.zap

  async authenticate(): Promise<boolean> {
    try {
      // Testar autenticação com uma chamada simples
      await this.makeRequest('/auth/validate')
      return true
    } catch (error) {
      console.error('ZAP authentication failed:', error)
      return false
    }
  }

  async listProperties(filters?: any): Promise<PortalProperty[]> {
    try {
      const queryParams = new URLSearchParams()
      
      if (filters?.city) queryParams.append('cidade', filters.city)
      if (filters?.state) queryParams.append('estado', filters.state)
      if (filters?.type) queryParams.append('tipo', this.mapValue('type', filters.type))
      if (filters?.purpose) queryParams.append('finalidade', this.mapValue('purpose', filters.purpose))
      if (filters?.minPrice) queryParams.append('preco_min', filters.minPrice.toString())
      if (filters?.maxPrice) queryParams.append('preco_max', filters.maxPrice.toString())
      if (filters?.bedrooms) queryParams.append('quartos', filters.bedrooms.toString())
      
      const response = await this.makeRequest(`/imoveis?${queryParams.toString()}`)
      
      return response.data.map((item: any) => this.mapFromPortalFormat(item))
    } catch (error) {
      console.error('Error listing ZAP properties:', error)
      throw error
    }
  }

  async createProperty(property: PortalProperty): Promise<PortalSyncResult> {
    try {
      const errors = this.validateProperty(property)
      if (errors.length > 0) {
        return this.createSyncResult(false, 'create', undefined, property.portalId, errors.join(', '))
      }

      const zapData = this.mapToPortalFormat(property)
      const response = await this.makeRequest('/imoveis', 'POST', zapData)
      
      return this.createSyncResult(true, 'create', response.id, property.portalId)
    } catch (error) {
      console.error('Error creating ZAP property:', error)
      return this.createSyncResult(false, 'create', undefined, property.portalId, error.message)
    }
  }

  async updateProperty(portalId: string, property: PortalProperty): Promise<PortalSyncResult> {
    try {
      const zapData = this.mapToPortalFormat(property)
      await this.makeRequest(`/imoveis/${portalId}`, 'PUT', zapData)
      
      return this.createSyncResult(true, 'update', portalId, property.portalId)
    } catch (error) {
      console.error('Error updating ZAP property:', error)
      return this.createSyncResult(false, 'update', portalId, property.portalId, error.message)
    }
  }

  async deleteProperty(portalId: string): Promise<PortalSyncResult> {
    try {
      await this.makeRequest(`/imoveis/${portalId}`, 'DELETE')
      
      return this.createSyncResult(true, 'delete', portalId)
    } catch (error) {
      console.error('Error deleting ZAP property:', error)
      return this.createSyncResult(false, 'delete', portalId, undefined, error.message)
    }
  }

  async syncProperty(karlaId: string, portalId: string): Promise<PortalSyncResult> {
    try {
      // Buscar propriedade no ZAP
      const zapProperty = await this.makeRequest(`/imoveis/${portalId}`)
      
      // Buscar propriedade no Karla360 (implementar)
      // const karlaProperty = await this.getKarlaProperty(karlaId)
      
      // Comparar e sincronizar
      // const conflicts = this.detectConflicts(karlaProperty, zapProperty)
      
      return this.createSyncResult(true, 'sync', portalId, karlaId)
    } catch (error) {
      console.error('Error syncing ZAP property:', error)
      return this.createSyncResult(false, 'sync', portalId, karlaId, error.message)
    }
  }

  // ============================================
  // MÉTODOS ESPECÍFICOS DO ZAP
  // ============================================

  protected mapToPortalFormat(property: PortalProperty): any {
    const zapData: any = {}
    
    // Mapear campos básicos
    zapData.titulo = property.title
    zapData.descricao = property.description
    zapData.tipo = this.mapValue('type', property.type)
    zapData.finalidade = this.mapValue('purpose', property.purpose)
    
    // Mapear localização
    zapData.cidade = property.city
    zapData.estado = property.state
    zapData.cep = property.zipCode
    zapData.endereco = property.address
    
    if (property.latitude && property.longitude) {
      zapData.coordenadas = {
        latitude: property.latitude,
        longitude: property.longitude
      }
    }
    
    // Mapear características
    zapData.quartos = property.bedrooms
    zapData.banheiros = property.bathrooms
    zapData.vagas = property.parkingSpaces
    zapData.area_total = property.totalArea
    zapData.area_construida = property.builtArea
    
    // Mapear valores
    if (property.salePrice) {
      zapData.preco_venda = property.salePrice
    }
    if (property.rentPrice) {
      zapData.preco_aluguel = property.rentPrice
    }
    if (property.condoFee) {
      zapData.condominio = property.condoFee
    }
    if (property.iptu) {
      zapData.iptu = property.iptu
    }
    
    // Mapear imagens
    if (property.images && property.images.length > 0) {
      zapData.imagens = property.images.map((img, index) => ({
        url: img.url,
        thumbnail: img.thumbnailUrl,
        legenda: img.caption,
        principal: img.isCover,
        ordem: index + 1
      }))
    }
    
    // Mapear features
    if (property.features && property.features.length > 0) {
      zapData.caracteristicas = property.features
    }
    
    // Dados específicos do portal
    zapData.status = this.mapStatusToZAP(property.status)
    zapData.moeda = property.currency
    zapData.data_criacao = property.createdAt.toISOString()
    zapData.data_atualizacao = property.updatedAt.toISOString()
    
    return zapData
  }

  protected mapFromPortalFormat(zapData: any): PortalProperty {
    return {
      portalId: zapData.id,
      portalType: 'zap',
      title: zapData.titulo,
      description: zapData.descricao,
      type: this.mapValueFromPortal('type', zapData.tipo),
      purpose: this.mapValueFromPortal('purpose', zapData.finalidade),
      status: this.mapStatusFromZAP(zapData.status),
      
      address: zapData.endereco,
      city: zapData.cidade,
      state: zapData.estado,
      zipCode: zapData.cep,
      country: 'BR',
      latitude: zapData.coordenadas?.latitude,
      longitude: zapData.coordenadas?.longitude,
      
      bedrooms: zapData.quartos || 0,
      bathrooms: zapData.banheiros || 0,
      suites: zapData.suites || 0,
      parkingSpaces: zapData.vagas || 0,
      totalArea: zapData.area_total || 0,
      builtArea: zapData.area_construida,
      
      currency: zapData.moeda || 'BRL',
      salePrice: zapData.preco_venda,
      rentPrice: zapData.preco_aluguel,
      condoFee: zapData.condominio,
      iptu: zapData.iptu,
      
      images: (zapData.imagens || []).map((img: any) => ({
        url: img.url,
        thumbnailUrl: img.thumbnail,
        caption: img.legenda,
        isCover: img.principal || false,
        order: img.ordem || 0,
        portalImageId: img.id
      })),
      
      features: zapData.caracteristicas || [],
      portalSpecificData: {
        zapId: zapData.id,
        zapUrl: zapData.url,
        zapStatus: zapData.status,
        zapCreatedAt: zapData.data_criacao,
        zapUpdatedAt: zapData.data_atualizacao
      },
      
      createdAt: new Date(zapData.data_criacao),
      updatedAt: new Date(zapData.data_atualizacao),
      lastSyncAt: new Date(),
      syncStatus: 'synced'
    }
  }

  private mapValue(field: string, value: any): string {
    const mapping = this.mapping.valueMappings[field]
    return mapping?.[value] || value
  }

  private mapValueFromPortal(field: string, value: any): string {
    const mapping = this.mapping.valueMappings[field]
    const reverseMapping = Object.fromEntries(
      Object.entries(mapping).map(([k, v]) => [v, k])
    )
    return reverseMapping?.[value] || value
  }

  private mapStatusToZAP(status: string): string {
    const statusMap: Record<string, string> = {
      'available': 'disponivel',
      'sold': 'vendido',
      'rented': 'alugado',
      'inactive': 'inativo'
    }
    return statusMap[status] || 'disponivel'
  }

  private mapStatusFromZAP(status: string): string {
    const statusMap: Record<string, string> = {
      'disponivel': 'available',
      'vendido': 'sold',
      'alugado': 'rented',
      'inativo': 'inactive'
    }
    return statusMap[status] || 'available'
  }
}
