// ============================================
// TIPOS PARA INTEGRAÇÃO COM PORTALS IMOBILIÁRIOS
// ============================================

export type PortalType = 'zap' | 'vivareal' | 'olx' | 'quintoandar' | 'idealista' | 'casasapo' | 'imovirtual'

export type PortalCountry = 'BR' | 'PT'

export interface PortalConfig {
  name: string
  type: PortalType
  country: PortalCountry
  baseUrl: string
  apiUrl: string
  authType: 'oauth' | 'api_key' | 'basic'
  rateLimit: {
    requests: number
    per: 'minute' | 'hour' | 'day'
  }
  supportedOperations: PortalOperation[]
}

export type PortalOperation = 'list' | 'create' | 'update' | 'delete' | 'sync'

export interface PortalCredentials {
  portalType: PortalType
  apiKey?: string
  clientId?: string
  clientSecret?: string
  username?: string
  password?: string
  accessToken?: string
  refreshToken?: string
  expiresAt?: Date
}

export interface PortalProperty {
  // ID único do portal
  portalId: string
  portalType: PortalType
  
  // Informações básicas
  title: string
  description: string
  type: 'apartment' | 'house' | 'commercial' | 'land' | 'rural'
  purpose: 'sale' | 'rent' | 'both'
  status: 'available' | 'sold' | 'rented' | 'inactive'
  
  // Localização
  address: string
  city: string
  state: string
  zipCode: string
  country: PortalCountry
  latitude?: number
  longitude?: number
  
  // Características
  bedrooms: number
  bathrooms: number
  suites: number
  parkingSpaces: number
  totalArea: number
  builtArea?: number
  
  // Valores
  currency: 'EUR' | 'BRL' | 'USD'
  salePrice?: number
  rentPrice?: number
  condoFee?: number
  iptu?: number
  
  // Imagens
  images: PortalImage[]
  
  // Features específicas do portal
  features: string[]
  portalSpecificData: Record<string, any>
  
  // Metadados
  createdAt: Date
  updatedAt: Date
  lastSyncAt?: Date
  syncStatus: 'pending' | 'synced' | 'error' | 'conflict'
  syncError?: string
}

export interface PortalImage {
  url: string
  thumbnailUrl?: string
  caption?: string
  isCover: boolean
  order: number
  portalImageId: string
}

export interface PortalSyncResult {
  success: boolean
  portalId?: string
  karlaId?: string
  operation: PortalOperation
  error?: string
  conflicts?: PortalConflict[]
}

export interface PortalConflict {
  field: string
  karlaValue: any
  portalValue: any
  resolution: 'keep_karla' | 'use_portal' | 'manual'
}

export interface PortalMapping {
  portalType: PortalType
  fieldMappings: Record<string, string>
  valueMappings: Record<string, Record<string, string>>
  requiredFields: string[]
  optionalFields: string[]
}

// ============================================
// CONFIGURAÇÕES DOS PORTALS
// ============================================

export const PORTAL_CONFIGS: Record<PortalType, PortalConfig> = {
  // 🇧🇷 BRASIL
  zap: {
    name: 'ZAP Imóveis',
    type: 'zap',
    country: 'BR',
    baseUrl: 'https://www.zapimoveis.com.br',
    apiUrl: 'https://api.zapimoveis.com.br',
    authType: 'api_key',
    rateLimit: { requests: 1000, per: 'hour' },
    supportedOperations: ['list', 'create', 'update', 'delete', 'sync']
  },
  
  vivareal: {
    name: 'Viva Real',
    type: 'vivareal',
    country: 'BR',
    baseUrl: 'https://www.vivareal.com.br',
    apiUrl: 'https://api.vivareal.com.br',
    authType: 'oauth',
    rateLimit: { requests: 500, per: 'hour' },
    supportedOperations: ['list', 'create', 'update', 'delete', 'sync']
  },
  
  olx: {
    name: 'OLX Imóveis',
    type: 'olx',
    country: 'BR',
    baseUrl: 'https://www.olx.com.br',
    apiUrl: 'https://api.olx.com.br',
    authType: 'oauth',
    rateLimit: { requests: 200, per: 'hour' },
    supportedOperations: ['list', 'create', 'update', 'delete']
  },
  
  quintoandar: {
    name: 'QuintoAndar',
    type: 'quintoandar',
    country: 'BR',
    baseUrl: 'https://www.quintoandar.com.br',
    apiUrl: 'https://api.quintoandar.com.br',
    authType: 'oauth',
    rateLimit: { requests: 300, per: 'hour' },
    supportedOperations: ['list', 'create', 'update', 'sync']
  },
  
  // 🇵🇹 PORTUGAL
  idealista: {
    name: 'Idealista',
    type: 'idealista',
    country: 'PT',
    baseUrl: 'https://www.idealista.pt',
    apiUrl: 'https://api.idealista.pt',
    authType: 'oauth',
    rateLimit: { requests: 1000, per: 'hour' },
    supportedOperations: ['list', 'create', 'update', 'delete', 'sync']
  },
  
  casasapo: {
    name: 'Casa Sapo',
    type: 'casasapo',
    country: 'PT',
    baseUrl: 'https://www.casasapo.pt',
    apiUrl: 'https://api.casasapo.pt',
    authType: 'api_key',
    rateLimit: { requests: 500, per: 'hour' },
    supportedOperations: ['list', 'create', 'update', 'delete', 'sync']
  },
  
  imovirtual: {
    name: 'Imovirtual',
    type: 'imovirtual',
    country: 'PT',
    baseUrl: 'https://www.imovirtual.com',
    apiUrl: 'https://api.imovirtual.com',
    authType: 'oauth',
    rateLimit: { requests: 300, per: 'hour' },
    supportedOperations: ['list', 'create', 'update', 'delete', 'sync']
  }
}

// ============================================
// MAPEAMENTOS DE CAMPOS
// ============================================

export const PORTAL_MAPPINGS: Record<PortalType, PortalMapping> = {
  zap: {
    portalType: 'zap',
    fieldMappings: {
      'title': 'titulo',
      'description': 'descricao',
      'type': 'tipo',
      'purpose': 'finalidade',
      'bedrooms': 'quartos',
      'bathrooms': 'banheiros',
      'parkingSpaces': 'vagas',
      'totalArea': 'area_total',
      'salePrice': 'preco_venda',
      'rentPrice': 'preco_aluguel',
      'city': 'cidade',
      'state': 'estado',
      'zipCode': 'cep'
    },
    valueMappings: {
      'type': {
        'apartment': 'Apartamento',
        'house': 'Casa',
        'commercial': 'Comercial',
        'land': 'Terreno'
      },
      'purpose': {
        'sale': 'Venda',
        'rent': 'Aluguel',
        'both': 'Venda e Aluguel'
      }
    },
    requiredFields: ['title', 'type', 'purpose', 'city', 'state'],
    optionalFields: ['description', 'bedrooms', 'bathrooms', 'totalArea', 'salePrice', 'rentPrice']
  },
  
  vivareal: {
    portalType: 'vivareal',
    fieldMappings: {
      'title': 'title',
      'description': 'description',
      'type': 'unitTypes',
      'purpose': 'businessType',
      'bedrooms': 'bedrooms',
      'bathrooms': 'bathrooms',
      'parkingSpaces': 'parkingSpaces',
      'totalArea': 'totalArea',
      'salePrice': 'price',
      'rentPrice': 'rentalPrice',
      'city': 'address.city',
      'state': 'address.state',
      'zipCode': 'address.zipCode'
    },
    valueMappings: {
      'type': {
        'apartment': 'APARTMENT',
        'house': 'HOUSE',
        'commercial': 'COMMERCIAL',
        'land': 'LAND'
      },
      'purpose': {
        'sale': 'SALE',
        'rent': 'RENTAL',
        'both': 'SALE_AND_RENTAL'
      }
    },
    requiredFields: ['title', 'type', 'purpose', 'city', 'state'],
    optionalFields: ['description', 'bedrooms', 'bathrooms', 'totalArea', 'price', 'rentalPrice']
  },
  
  olx: {
    portalType: 'olx',
    fieldMappings: {
      'title': 'title',
      'description': 'description',
      'type': 'category',
      'purpose': 'ad_type',
      'bedrooms': 'rooms',
      'bathrooms': 'bathrooms',
      'parkingSpaces': 'garage',
      'totalArea': 'area',
      'salePrice': 'price',
      'rentPrice': 'rent_price',
      'city': 'city',
      'state': 'state',
      'zipCode': 'zipcode'
    },
    valueMappings: {
      'type': {
        'apartment': 'apartamentos',
        'house': 'casas',
        'commercial': 'comerciais',
        'land': 'terrenos'
      },
      'purpose': {
        'sale': 'venda',
        'rent': 'aluguel',
        'both': 'venda_e_aluguel'
      }
    },
    requiredFields: ['title', 'type', 'purpose', 'city', 'state'],
    optionalFields: ['description', 'rooms', 'bathrooms', 'area', 'price', 'rent_price']
  },
  
  quintoandar: {
    portalType: 'quintoandar',
    fieldMappings: {
      'title': 'title',
      'description': 'description',
      'type': 'property_type',
      'purpose': 'rental',
      'bedrooms': 'bedrooms',
      'bathrooms': 'bathrooms',
      'parkingSpaces': 'parking_spaces',
      'totalArea': 'area',
      'rentPrice': 'rent',
      'city': 'city',
      'state': 'state',
      'zipCode': 'zipcode'
    },
    valueMappings: {
      'type': {
        'apartment': 'apartment',
        'house': 'house',
        'commercial': 'commercial'
      },
      'purpose': {
        'rent': 'rental'
      }
    },
    requiredFields: ['title', 'type', 'city', 'state'],
    optionalFields: ['description', 'bedrooms', 'bathrooms', 'area', 'rent']
  },
  
  idealista: {
    portalType: 'idealista',
    fieldMappings: {
      'title': 'title',
      'description': 'description',
      'type': 'propertyType',
      'purpose': 'operation',
      'bedrooms': 'bedrooms',
      'bathrooms': 'bathrooms',
      'parkingSpaces': 'parkingSpaces',
      'totalArea': 'surface',
      'salePrice': 'price',
      'rentPrice': 'rentPrice',
      'city': 'address',
      'state': 'province',
      'zipCode': 'postalCode'
    },
    valueMappings: {
      'type': {
        'apartment': 'flat',
        'house': 'house',
        'commercial': 'commercial',
        'land': 'land'
      },
      'purpose': {
        'sale': 'sale',
        'rent': 'rent',
        'both': 'sale_rent'
      }
    },
    requiredFields: ['title', 'type', 'purpose', 'address', 'province'],
    optionalFields: ['description', 'bedrooms', 'bathrooms', 'surface', 'price', 'rentPrice']
  },
  
  casasapo: {
    portalType: 'casasapo',
    fieldMappings: {
      'title': 'titulo',
      'description': 'descricao',
      'type': 'tipo',
      'purpose': 'finalidade',
      'bedrooms': 'quartos',
      'bathrooms': 'casas_banho',
      'parkingSpaces': 'lugares_garagem',
      'totalArea': 'area_bruta',
      'salePrice': 'preco_venda',
      'rentPrice': 'preco_arrendamento',
      'city': 'cidade',
      'state': 'distrito',
      'zipCode': 'codigo_postal'
    },
    valueMappings: {
      'type': {
        'apartment': 'Apartamento',
        'house': 'Moradia',
        'commercial': 'Comercial',
        'land': 'Terreno'
      },
      'purpose': {
        'sale': 'Venda',
        'rent': 'Arrendamento',
        'both': 'Venda e Arrendamento'
      }
    },
    requiredFields: ['titulo', 'tipo', 'finalidade', 'cidade', 'distrito'],
    optionalFields: ['descricao', 'quartos', 'casas_banho', 'area_bruta', 'preco_venda', 'preco_arrendamento']
  },
  
  imovirtual: {
    portalType: 'imovirtual',
    fieldMappings: {
      'title': 'title',
      'description': 'description',
      'type': 'property_type',
      'purpose': 'transaction_type',
      'bedrooms': 'bedrooms',
      'bathrooms': 'bathrooms',
      'parkingSpaces': 'parking_spaces',
      'totalArea': 'area',
      'salePrice': 'price',
      'rentPrice': 'rent_price',
      'city': 'city',
      'state': 'district',
      'zipCode': 'postal_code'
    },
    valueMappings: {
      'type': {
        'apartment': 'apartment',
        'house': 'house',
        'commercial': 'commercial',
        'land': 'land'
      },
      'purpose': {
        'sale': 'sale',
        'rent': 'rent',
        'both': 'sale_rent'
      }
    },
    requiredFields: ['title', 'property_type', 'transaction_type', 'city', 'district'],
    optionalFields: ['description', 'bedrooms', 'bathrooms', 'area', 'price', 'rent_price']
  }
}
