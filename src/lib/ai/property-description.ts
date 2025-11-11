/**
 * AI Property Description Generator
 * Gera descrições automáticas para propriedades usando IA
 */

export interface PropertyDescriptionData {
  title: string
  type: string
  purpose: 'sale' | 'rent' | 'both'
  city: string
  state: string
  neighborhood?: string
  bedrooms: number
  bathrooms: number
  total_area?: number
  built_area?: number
  parking_spaces: number
  features: string[]
  sale_price?: number
  rent_price?: number
  currency: string
  description?: string
}

export interface GeneratedDescription {
  title: string
  description: string
  highlights: string[]
  features: string[]
  location: string
  price: string
  callToAction: string
}

export class PropertyDescriptionAI {
  private propertyTypes = {
    'apartment': 'Apartamento',
    'house': 'Casa',
    'studio': 'Studio',
    'penthouse': 'Cobertura',
    'commercial': 'Imóvel Comercial',
    'land': 'Terreno',
    'farm': 'Chácara',
    'warehouse': 'Galpão',
    'office': 'Escritório'
  }

  private purposeLabels = {
    'sale': 'Venda',
    'rent': 'Aluguel',
    'both': 'Venda e Aluguel'
  }

  private featureTranslations = {
    'pool': 'Piscina',
    'gym': 'Academia',
    'barbecue': 'Churrasqueira',
    'parking': 'Vaga de garagem',
    'elevator': 'Elevador',
    'security': 'Portaria 24h',
    'garden': 'Jardim',
    'balcony': 'Varanda',
    'balcony': 'Sacada',
    'air_conditioning': 'Ar condicionado',
    'furnished': 'Mobiliado',
    'pet_friendly': 'Aceita pets'
  }

  /**
   * Gera descrição completa para uma propriedade
   */
  async generateDescription(property: PropertyDescriptionData): Promise<GeneratedDescription> {
    const typeLabel = this.propertyTypes[property.type as keyof typeof this.propertyTypes] || property.type
    const purposeLabel = this.purposeLabels[property.purpose]
    
    // Gerar título
    const title = this.generateTitle(property, typeLabel)
    
    // Gerar descrição principal
    const description = this.generateMainDescription(property, typeLabel, purposeLabel)
    
    // Extrair destaques
    const highlights = this.extractHighlights(property)
    
    // Traduzir features
    const features = this.translateFeatures(property.features)
    
    // Gerar descrição de localização
    const location = this.generateLocationDescription(property)
    
    // Gerar descrição de preço
    const price = this.generatePriceDescription(property)
    
    // Gerar call to action
    const callToAction = this.generateCallToAction(property, purposeLabel)

    return {
      title,
      description,
      highlights,
      features,
      location,
      price,
      callToAction
    }
  }

  private generateTitle(property: PropertyDescriptionData, typeLabel: string): string {
    const area = property.total_area ? `${property.total_area}m²` : ''
    const bedrooms = property.bedrooms > 0 ? `${property.bedrooms} quartos` : ''
    const location = property.neighborhood ? `em ${property.neighborhood}` : `em ${property.city}`
    
    const parts = [typeLabel, bedrooms, area].filter(Boolean)
    const baseTitle = parts.join(' - ')
    
    return `${baseTitle} ${location}`
  }

  private generateMainDescription(
    property: PropertyDescriptionData, 
    typeLabel: string, 
    purposeLabel: string
  ): string {
    const area = property.total_area ? `${property.total_area}m²` : 'área não informada'
    const bedrooms = property.bedrooms > 0 ? `${property.bedrooms} quartos` : 'sem quartos'
    const bathrooms = property.bathrooms > 0 ? `${property.bathrooms} banheiros` : 'sem banheiros'
    const parking = property.parking_spaces > 0 ? `${property.parking_spaces} vagas` : 'sem vagas'
    
    let description = `Excelente ${typeLabel.toLowerCase()} para ${purposeLabel.toLowerCase()} com ${area} de área total. `
    
    if (property.bedrooms > 0) {
      description += `Possui ${bedrooms} e ${bathrooms}. `
    }
    
    if (property.parking_spaces > 0) {
      description += `Garagem para ${parking}. `
    }
    
    if (property.features.length > 0) {
      const mainFeatures = property.features.slice(0, 3)
      description += `Destaque para: ${mainFeatures.join(', ')}. `
    }
    
    description += `Localizado em ${property.neighborhood || property.city}, ${property.state}. `
    
    if (property.purpose === 'sale' && property.sale_price) {
      description += `Valor de venda: ${this.formatCurrency(property.sale_price, property.currency)}. `
    } else if (property.purpose === 'rent' && property.rent_price) {
      description += `Valor do aluguel: ${this.formatCurrency(property.rent_price, property.currency)}. `
    } else if (property.purpose === 'both') {
      if (property.sale_price) {
        description += `Venda: ${this.formatCurrency(property.sale_price, property.currency)}. `
      }
      if (property.rent_price) {
        description += `Aluguel: ${this.formatCurrency(property.rent_price, property.currency)}. `
      }
    }
    
    return description
  }

  private extractHighlights(property: PropertyDescriptionData): string[] {
    const highlights: string[] = []
    
    // Área
    if (property.total_area) {
      if (property.total_area >= 200) {
        highlights.push('Área ampla')
      } else if (property.total_area >= 100) {
        highlights.push('Área generosa')
      }
    }
    
    // Quartos
    if (property.bedrooms >= 4) {
      highlights.push('Múltiplos quartos')
    } else if (property.bedrooms >= 3) {
      highlights.push('Boa distribuição')
    }
    
    // Features especiais
    const specialFeatures = property.features.filter(f => 
      ['piscina', 'academia', 'churrasqueira', 'portaria 24h', 'elevador'].some(sf => 
        f.toLowerCase().includes(sf)
      )
    )
    
    if (specialFeatures.length > 0) {
      highlights.push(...specialFeatures.slice(0, 2))
    }
    
    // Localização
    if (property.neighborhood) {
      highlights.push(`Localização em ${property.neighborhood}`)
    }
    
    return highlights.slice(0, 4) // Máximo 4 destaques
  }

  private translateFeatures(features: string[]): string[] {
    return features.map(feature => {
      const lowerFeature = feature.toLowerCase()
      for (const [key, translation] of Object.entries(this.featureTranslations)) {
        if (lowerFeature.includes(key)) {
          return translation
        }
      }
      return feature // Retorna original se não encontrar tradução
    })
  }

  private generateLocationDescription(property: PropertyDescriptionData): string {
    let location = `Localizado em ${property.city}, ${property.state}`
    
    if (property.neighborhood) {
      location += `, no bairro ${property.neighborhood}`
    }
    
    // Adicionar informações sobre a região (se disponível)
    const regionInfo = this.getRegionInfo(property.city, property.state)
    if (regionInfo) {
      location += `. ${regionInfo}`
    }
    
    return location
  }

  private generatePriceDescription(property: PropertyDescriptionData): string {
    if (property.purpose === 'sale' && property.sale_price) {
      return `Valor de venda: ${this.formatCurrency(property.sale_price, property.currency)}`
    }
    
    if (property.purpose === 'rent' && property.rent_price) {
      return `Valor do aluguel: ${this.formatCurrency(property.rent_price, property.currency)}`
    }
    
    if (property.purpose === 'both') {
      const prices = []
      if (property.sale_price) {
        prices.push(`Venda: ${this.formatCurrency(property.sale_price, property.currency)}`)
      }
      if (property.rent_price) {
        prices.push(`Aluguel: ${this.formatCurrency(property.rent_price, property.currency)}`)
      }
      return prices.join(' | ')
    }
    
    return 'Valor sob consulta'
  }

  private generateCallToAction(property: PropertyDescriptionData, purposeLabel: string): string {
    const actions = {
      'sale': 'Agende sua visita e realize o sonho da casa própria!',
      'rent': 'Agende sua visita e encontre o lar ideal!',
      'both': 'Agende sua visita e conheça esta excelente oportunidade!'
    }
    
    return actions[property.purpose] || 'Agende sua visita!'
  }

  private getRegionInfo(city: string, state: string): string | null {
    // Informações sobre regiões (pode ser expandido)
    const regionInfo: Record<string, Record<string, string>> = {
      'São Paulo': {
        'SP': 'Capital econômica do Brasil, com excelente infraestrutura e oportunidades'
      },
      'Rio de Janeiro': {
        'RJ': 'Cidade maravilhosa com belezas naturais únicas'
      },
      'Brasília': {
        'DF': 'Capital federal com planejamento urbano exemplar'
      },
      'Lisboa': {
        'Portugal': 'Capital portuguesa com rica história e cultura'
      },
      'Porto': {
        'Portugal': 'Cidade histórica com tradição e modernidade'
      }
    }
    
    return regionInfo[city]?.[state] || null
  }

  private formatCurrency(value: number, currency: string): string {
    const locale = currency === 'EUR' ? 'pt-PT' : 'pt-BR'
    const currencyCode = currency === 'EUR' ? 'EUR' : 'BRL'
    
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 0
    }).format(value)
  }

  /**
   * Gera descrição otimizada para SEO
   */
  async generateSEODescription(property: PropertyDescriptionData): Promise<string> {
    const typeLabel = this.propertyTypes[property.type as keyof typeof this.propertyTypes] || property.type
    const area = property.total_area ? `${property.total_area}m²` : ''
    const bedrooms = property.bedrooms > 0 ? `${property.bedrooms} quartos` : ''
    const location = property.neighborhood ? `${property.neighborhood}, ${property.city}` : property.city
    
    let seoDescription = `${typeLabel} para ${property.purpose}`
    
    if (bedrooms) seoDescription += ` com ${bedrooms}`
    if (area) seoDescription += ` e ${area}`
    if (property.features.length > 0) {
      seoDescription += `, ${property.features.slice(0, 2).join(', ')}`
    }
    
    seoDescription += ` em ${location}, ${property.state}. `
    
    if (property.sale_price) {
      seoDescription += `Venda por ${this.formatCurrency(property.sale_price, property.currency)}. `
    }
    if (property.rent_price) {
      seoDescription += `Aluguel por ${this.formatCurrency(property.rent_price, property.currency)}. `
    }
    
    seoDescription += 'Agende sua visita!'
    
    return seoDescription
  }

  /**
   * Gera descrição para portais imobiliários
   */
  async generatePortalDescription(property: PropertyDescriptionData, portal: string): Promise<string> {
    const baseDescription = await this.generateMainDescription(
      property, 
      this.propertyTypes[property.type as keyof typeof this.propertyTypes] || property.type,
      this.purposeLabels[property.purpose]
    )
    
    // Adicionar informações específicas do portal
    const portalSpecific = this.getPortalSpecificInfo(portal)
    
    return `${baseDescription} ${portalSpecific}`
  }

  private getPortalSpecificInfo(portal: string): string {
    const portalInfo: Record<string, string> = {
      'zap': 'Imóvel cadastrado no ZAP Imóveis.',
      'vivareal': 'Imóvel cadastrado no VivaReal.',
      'olx': 'Imóvel cadastrado no OLX.',
      'idealista': 'Imóvel cadastrado no Idealista.',
      'casa_sapo': 'Imóvel cadastrado no Casa Sapo.',
      'imovirtual': 'Imóvel cadastrado no Imovirtual.'
    }
    
    return portalInfo[portal.toLowerCase()] || 'Imóvel cadastrado em portal imobiliário.'
  }
}
