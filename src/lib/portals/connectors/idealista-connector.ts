// ============================================
// CONECTOR IDEALISTA (PORTUGAL)
// ============================================

import { BasePortalConnector } from '../base-connector'
import { PortalProperty, PortalSyncResult, PortalOperation, PORTAL_MAPPINGS } from '../types'

export class IdealistaConnector extends BasePortalConnector {
  private readonly mapping = PORTAL_MAPPINGS.idealista

  async authenticate(): Promise<boolean> {
    try {
      // Idealista usa OAuth 2.0
      if (!this.credentials.accessToken) {
        await this.refreshAccessToken()
      }
      
      // Testar autenticação
      await this.makeRequest('/oauth/token/validate')
      return true
    } catch (error) {
      console.error('Idealista authentication failed:', error)
      return false
    }
  }

  async listProperties(filters?: any): Promise<PortalProperty[]> {
    try {
      const queryParams = new URLSearchParams()
      
      if (filters?.city) queryParams.append('address', filters.city)
      if (filters?.state) queryParams.append('province', filters.state)
      if (filters?.type) queryParams.append('propertyType', this.mapValue('type', filters.type))
      if (filters?.purpose) queryParams.append('operation', this.mapValue('purpose', filters.purpose))
      if (filters?.minPrice) queryParams.append('minPrice', filters.minPrice.toString())
      if (filters?.maxPrice) queryParams.append('maxPrice', filters.maxPrice.toString())
      if (filters?.bedrooms) queryParams.append('bedrooms', filters.bedrooms.toString())
      
      const response = await this.makeRequest(`/properties?${queryParams.toString()}`)
      
      return response.elementList.map((item: any) => this.mapFromPortalFormat(item))
    } catch (error) {
      console.error('Error listing Idealista properties:', error)
      throw error
    }
  }

  async createProperty(property: PortalProperty): Promise<PortalSyncResult> {
    try {
      const errors = this.validateProperty(property)
      if (errors.length > 0) {
        return this.createSyncResult(false, 'create', undefined, property.portalId, errors.join(', '))
      }

      const idealistaData = this.mapToPortalFormat(property)
      const response = await this.makeRequest('/properties', 'POST', idealistaData)
      
      return this.createSyncResult(true, 'create', response.propertyId, property.portalId)
    } catch (error) {
      console.error('Error creating Idealista property:', error)
      return this.createSyncResult(false, 'create', undefined, property.portalId, error.message)
    }
  }

  async updateProperty(portalId: string, property: PortalProperty): Promise<PortalSyncResult> {
    try {
      const idealistaData = this.mapToPortalFormat(property)
      await this.makeRequest(`/properties/${portalId}`, 'PUT', idealistaData)
      
      return this.createSyncResult(true, 'update', portalId, property.portalId)
    } catch (error) {
      console.error('Error updating Idealista property:', error)
      return this.createSyncResult(false, 'update', portalId, property.portalId, error.message)
    }
  }

  async deleteProperty(portalId: string): Promise<PortalSyncResult> {
    try {
      await this.makeRequest(`/properties/${portalId}`, 'DELETE')
      
      return this.createSyncResult(true, 'delete', portalId)
    } catch (error) {
      console.error('Error deleting Idealista property:', error)
      return this.createSyncResult(false, 'delete', portalId, undefined, error.message)
    }
  }

  async syncProperty(karlaId: string, portalId: string): Promise<PortalSyncResult> {
    try {
      // Buscar propriedade no Idealista
      const idealistaProperty = await this.makeRequest(`/properties/${portalId}`)
      
      // Buscar propriedade no Karla360 (implementar)
      // const karlaProperty = await this.getKarlaProperty(karlaId)
      
      // Comparar e sincronizar
      // const conflicts = this.detectConflicts(karlaProperty, idealistaProperty)
      
      return this.createSyncResult(true, 'sync', portalId, karlaId)
    } catch (error) {
      console.error('Error syncing Idealista property:', error)
      return this.createSyncResult(false, 'sync', portalId, karlaId, error.message)
    }
  }

  // ============================================
  // MÉTODOS ESPECÍFICOS DO IDEALISTA
  // ============================================

  private async refreshAccessToken(): Promise<void> {
    try {
      const response = await fetch(`${this.config.apiUrl}/oauth/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${btoa(`${this.credentials.clientId}:${this.credentials.clientSecret}`)}`
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          scope: 'read write'
        })
      })

      if (!response.ok) {
        throw new Error('Failed to refresh access token')
      }

      const data = await response.json()
      this.credentials.accessToken = data.access_token
      this.credentials.expiresAt = new Date(Date.now() + (data.expires_in * 1000))
    } catch (error) {
      console.error('Error refreshing Idealista access token:', error)
      throw error
    }
  }

  protected mapToPortalFormat(property: PortalProperty): any {
    const idealistaData: any = {}
    
    // Mapear campos básicos
    idealistaData.title = property.title
    idealistaData.description = property.description
    idealistaData.propertyType = this.mapValue('type', property.type)
    idealistaData.operation = this.mapValue('purpose', property.purpose)
    
    // Mapear localização
    idealistaData.address = property.address
    idealistaData.province = property.state
    idealistaData.postalCode = property.zipCode
    idealistaData.city = property.city
    
    if (property.latitude && property.longitude) {
      idealistaData.latitude = property.latitude
      idealistaData.longitude = property.longitude
    }
    
    // Mapear características
    idealistaData.bedrooms = property.bedrooms
    idealistaData.bathrooms = property.bathrooms
    idealistaData.parkingSpaces = property.parkingSpaces
    idealistaData.surface = property.totalArea
    idealistaData.builtSurface = property.builtArea
    
    // Mapear valores
    if (property.salePrice) {
      idealistaData.price = property.salePrice
    }
    if (property.rentPrice) {
      idealistaData.rentPrice = property.rentPrice
    }
    
    // Mapear imagens
    if (property.images && property.images.length > 0) {
      idealistaData.images = property.images.map((img, index) => ({
        url: img.url,
        thumbnailUrl: img.thumbnailUrl,
        caption: img.caption,
        isMain: img.isCover,
        order: index + 1
      }))
    }
    
    // Mapear features
    if (property.features && property.features.length > 0) {
      idealistaData.features = property.features
    }
    
    // Dados específicos do portal
    idealistaData.status = this.mapStatusToIdealista(property.status)
    idealistaData.currency = property.currency
    idealistaData.createdAt = property.createdAt.toISOString()
    idealistaData.updatedAt = property.updatedAt.toISOString()
    
    return idealistaData
  }

  protected mapFromPortalFormat(idealistaData: any): PortalProperty {
    return {
      portalId: idealistaData.propertyId,
      portalType: 'idealista',
      title: idealistaData.title,
      description: idealistaData.description,
      type: this.mapValueFromPortal('type', idealistaData.propertyType),
      purpose: this.mapValueFromPortal('purpose', idealistaData.operation),
      status: this.mapStatusFromIdealista(idealistaData.status),
      
      address: idealistaData.address,
      city: idealistaData.city,
      state: idealistaData.province,
      zipCode: idealistaData.postalCode,
      country: 'PT',
      latitude: idealistaData.latitude,
      longitude: idealistaData.longitude,
      
      bedrooms: idealistaData.bedrooms || 0,
      bathrooms: idealistaData.bathrooms || 0,
      suites: idealistaData.suites || 0,
      parkingSpaces: idealistaData.parkingSpaces || 0,
      totalArea: idealistaData.surface || 0,
      builtArea: idealistaData.builtSurface,
      
      currency: idealistaData.currency || 'EUR',
      salePrice: idealistaData.price,
      rentPrice: idealistaData.rentPrice,
      condoFee: idealistaData.condoFee,
      iptu: idealistaData.iptu,
      
      images: (idealistaData.images || []).map((img: any) => ({
        url: img.url,
        thumbnailUrl: img.thumbnailUrl,
        caption: img.caption,
        isCover: img.isMain || false,
        order: img.order || 0,
        portalImageId: img.id
      })),
      
      features: idealistaData.features || [],
      portalSpecificData: {
        idealistaId: idealistaData.propertyId,
        idealistaUrl: idealistaData.url,
        idealistaStatus: idealistaData.status,
        idealistaCreatedAt: idealistaData.createdAt,
        idealistaUpdatedAt: idealistaData.updatedAt
      },
      
      createdAt: new Date(idealistaData.createdAt),
      updatedAt: new Date(idealistaData.updatedAt),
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

  private mapStatusToIdealista(status: string): string {
    const statusMap: Record<string, string> = {
      'available': 'available',
      'sold': 'sold',
      'rented': 'rented',
      'inactive': 'inactive'
    }
    return statusMap[status] || 'available'
  }

  private mapStatusFromIdealista(status: string): string {
    const statusMap: Record<string, string> = {
      'available': 'available',
      'sold': 'sold',
      'rented': 'rented',
      'inactive': 'inactive'
    }
    return statusMap[status] || 'available'
  }
}
