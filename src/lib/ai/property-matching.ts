/**
 * AI Property Matching Engine
 * Algoritmo avançado de matching entre propriedades e leads
 */

export interface PropertyData {
  id: string
  title: string
  type: string
  purpose: 'sale' | 'rent' | 'both'
  city: string
  state: string
  neighborhood?: string
  sale_price?: number
  rent_price?: number
  currency: string
  bedrooms: number
  bathrooms: number
  total_area?: number
  features: string[]
  description?: string
}

export interface LeadData {
  id: string
  full_name: string
  search_objective: string
  property_type: string
  min_price?: number
  max_price?: number
  location_interest: string[]
  specific_details?: string
  lead_score: number
  buyer_status?: string
  purchase_timeline?: string
  payment_method?: string
}

export interface MatchResult {
  score: number
  reasons: string[]
  breakdown: {
    type: number
    purpose: number
    price: number
    location: number
    characteristics: number
    urgency: number
    budget: number
  }
  confidence: 'high' | 'medium' | 'low'
  recommendations: string[]
}

export class PropertyMatchingAI {
  private typeWeights = {
    'apartment': { 'apartamento': 1.0, 'casa': 0.3, 'studio': 0.7, 'cobertura': 0.8 },
    'house': { 'casa': 1.0, 'sobrado': 0.9, 'apartamento': 0.4, 'terreno': 0.6 },
    'studio': { 'studio': 1.0, 'kitnet': 0.9, 'apartamento': 0.5 },
    'penthouse': { 'cobertura': 1.0, 'penthouse': 1.0, 'apartamento': 0.6 },
    'commercial': { 'comercial': 1.0, 'loja': 0.9, 'galpão': 0.8 },
    'land': { 'terreno': 1.0, 'lote': 0.9, 'chácara': 0.7 }
  }

  private purposeWeights = {
    'sale': { 'comprar': 1.0, 'buy': 1.0, 'investir': 0.8 },
    'rent': { 'alugar': 1.0, 'rent': 1.0, 'locação': 1.0 },
    'both': { 'comprar': 0.8, 'alugar': 0.8, 'investir': 0.9 }
  }

  private urgencyWeights = {
    'imediato': 1.2,
    'curto prazo': 1.0,
    'longo prazo': 0.8,
    'apenas pesquisando': 0.6
  }

  private buyerStatusWeights = {
    '1ª viagem': 1.1,
    'troca': 1.0,
    'investidor': 0.9,
    'aposentado': 0.8,
    'jovem casal': 1.0
  }

  /**
   * Calcula match score entre propriedade e lead
   */
  async calculateMatch(property: PropertyData, lead: LeadData): Promise<MatchResult> {
    const breakdown = {
      type: 0,
      purpose: 0,
      price: 0,
      location: 0,
      characteristics: 0,
      urgency: 0,
      budget: 0
    }

    const reasons: string[] = []
    const recommendations: string[] = []

    // 1. Tipo de imóvel (25 pontos)
    breakdown.type = this.calculateTypeMatch(property.type, lead.property_type)
    if (breakdown.type > 0) {
      reasons.push(`Tipo de imóvel compatível (${Math.round(breakdown.type)}%)`)
    }

    // 2. Finalidade (20 pontos)
    breakdown.purpose = this.calculatePurposeMatch(property.purpose, lead.search_objective)
    if (breakdown.purpose > 0) {
      reasons.push(`Finalidade compatível (${Math.round(breakdown.purpose)}%)`)
    }

    // 3. Preço (25 pontos)
    const priceMatch = this.calculatePriceMatch(property, lead)
    breakdown.price = priceMatch.score
    if (priceMatch.score > 0) {
      reasons.push(priceMatch.reason)
    }

    // 4. Localização (15 pontos)
    breakdown.location = this.calculateLocationMatch(property, lead)
    if (breakdown.location > 0) {
      reasons.push(`Localização compatível (${Math.round(breakdown.location)}%)`)
    }

    // 5. Características (10 pontos)
    breakdown.characteristics = this.calculateCharacteristicsMatch(property, lead)
    if (breakdown.characteristics > 0) {
      reasons.push(`Características compatíveis (${Math.round(breakdown.characteristics)}%)`)
    }

    // 6. Urgência (5 pontos)
    breakdown.urgency = this.calculateUrgencyMatch(lead)
    if (breakdown.urgency > 0) {
      reasons.push(`Lead com urgência alta (${Math.round(breakdown.urgency)}%)`)
    }

    // 7. Budget (0 pontos - apenas para análise)
    breakdown.budget = this.calculateBudgetCompatibility(property, lead)

    // Calcular score total
    const totalScore = Math.min(
      breakdown.type + breakdown.purpose + breakdown.price + 
      breakdown.location + breakdown.characteristics + breakdown.urgency,
      100
    )

    // Determinar confiança
    const confidence = this.determineConfidence(totalScore, breakdown)

    // Gerar recomendações
    this.generateRecommendations(property, lead, breakdown, recommendations)

    return {
      score: Math.round(totalScore),
      reasons,
      breakdown,
      confidence,
      recommendations
    }
  }

  private calculateTypeMatch(propertyType: string, leadType: string): number {
    const weights = this.typeWeights[propertyType as keyof typeof this.typeWeights]
    if (!weights) return 0

    const leadTypeLower = leadType.toLowerCase()
    let maxWeight = 0

    for (const [type, weight] of Object.entries(weights)) {
      if (leadTypeLower.includes(type.toLowerCase())) {
        maxWeight = Math.max(maxWeight, weight)
      }
    }

    return maxWeight * 25 // Máximo 25 pontos
  }

  private calculatePurposeMatch(propertyPurpose: string, leadObjective: string): number {
    const weights = this.purposeWeights[propertyPurpose as keyof typeof this.purposeWeights]
    if (!weights) return 0

    const objectiveLower = leadObjective.toLowerCase()
    let maxWeight = 0

    for (const [purpose, weight] of Object.entries(weights)) {
      if (objectiveLower.includes(purpose.toLowerCase())) {
        maxWeight = Math.max(maxWeight, weight)
      }
    }

    return maxWeight * 20 // Máximo 20 pontos
  }

  private calculatePriceMatch(property: PropertyData, lead: LeadData): { score: number; reason: string } {
    if (!lead.min_price || !lead.max_price) {
      return { score: 0, reason: 'Orçamento não informado' }
    }

    const leadMin = lead.min_price
    const leadMax = lead.max_price
    const leadBudget = (leadMin + leadMax) / 2

    // Verificar preço de venda
    if (property.sale_price) {
      if (property.sale_price >= leadMin && property.sale_price <= leadMax) {
        return { 
          score: 25, 
          reason: `Preço de venda perfeito: ${this.formatCurrency(property.sale_price)}` 
        }
      }
      
      if (property.sale_price <= leadMax * 1.1) {
        return { 
          score: 20, 
          reason: `Preço de venda próximo: ${this.formatCurrency(property.sale_price)}` 
        }
      }
    }

    // Verificar preço de aluguel
    if (property.rent_price) {
      if (property.rent_price >= leadMin && property.rent_price <= leadMax) {
        return { 
          score: 25, 
          reason: `Preço de aluguel perfeito: ${this.formatCurrency(property.rent_price)}` 
        }
      }
      
      if (property.rent_price <= leadMax * 1.1) {
        return { 
          score: 20, 
          reason: `Preço de aluguel próximo: ${this.formatCurrency(property.rent_price)}` 
        }
      }
    }

    return { score: 0, reason: 'Preço fora do orçamento' }
  }

  private calculateLocationMatch(property: PropertyData, lead: LeadData): number {
    if (!lead.location_interest || lead.location_interest.length === 0) {
      return 0
    }

    const propertyLocation = `${property.city} ${property.state} ${property.neighborhood || ''}`.toLowerCase()
    
    for (const interest of lead.location_interest) {
      if (propertyLocation.includes(interest.toLowerCase())) {
        return 15 // Match exato
      }
    }

    // Verificar proximidade por cidade
    for (const interest of lead.location_interest) {
      if (property.city.toLowerCase().includes(interest.toLowerCase()) || 
          interest.toLowerCase().includes(property.city.toLowerCase())) {
        return 10 // Match por cidade
      }
    }

    return 0
  }

  private calculateCharacteristicsMatch(property: PropertyData, lead: LeadData): number {
    let score = 0

    // Quartos
    if (lead.specific_details) {
      const details = lead.specific_details.toLowerCase()
      
      // Buscar menção a quartos
      const bedroomMatch = details.match(/(\d+)\s*(quarto|dormitório|dorm)/)
      if (bedroomMatch) {
        const desiredBedrooms = parseInt(bedroomMatch[1])
        if (property.bedrooms >= desiredBedrooms) {
          score += 3
        }
      }

      // Buscar menção a banheiros
      const bathroomMatch = details.match(/(\d+)\s*(banheiro|wc)/)
      if (bathroomMatch) {
        const desiredBathrooms = parseInt(bathroomMatch[1])
        if (property.bathrooms >= desiredBathrooms) {
          score += 2
        }
      }

      // Buscar menção a área
      const areaMatch = details.match(/(\d+)\s*(m²|metro|m2)/)
      if (areaMatch && property.total_area) {
        const desiredArea = parseInt(areaMatch[1])
        if (property.total_area >= desiredArea) {
          score += 3
        }
      }
    }

    // Features específicas mencionadas
    if (lead.specific_details) {
      const details = lead.specific_details.toLowerCase()
      const propertyFeatures = property.features.map(f => f.toLowerCase())
      
      const featureKeywords = [
        'piscina', 'academia', 'churrasqueira', 'garagem', 'elevador',
        'portaria', 'segurança', 'jardim', 'varanda', 'sacada'
      ]

      for (const keyword of featureKeywords) {
        if (details.includes(keyword) && propertyFeatures.some(f => f.includes(keyword))) {
          score += 1
        }
      }
    }

    return Math.min(score, 10) // Máximo 10 pontos
  }

  private calculateUrgencyMatch(lead: LeadData): number {
    if (!lead.purchase_timeline) return 0

    const timeline = lead.purchase_timeline.toLowerCase()
    const weight = this.urgencyWeights[timeline as keyof typeof this.urgencyWeights] || 0.8

    return weight * 5 // Máximo 5 pontos
  }

  private calculateBudgetCompatibility(property: PropertyData, lead: LeadData): number {
    if (!lead.min_price || !lead.max_price) return 0

    const leadBudget = (lead.min_price + lead.max_price) / 2
    const propertyPrice = property.sale_price || property.rent_price || 0

    if (propertyPrice === 0) return 0

    const ratio = propertyPrice / leadBudget
    if (ratio >= 0.8 && ratio <= 1.2) return 1.0 // Dentro do orçamento
    if (ratio >= 0.6 && ratio <= 1.4) return 0.7 // Próximo do orçamento
    return 0.3 // Fora do orçamento
  }

  private determineConfidence(score: number, breakdown: any): 'high' | 'medium' | 'low' {
    if (score >= 80 && breakdown.type > 20 && breakdown.purpose > 15 && breakdown.price > 20) {
      return 'high'
    }
    if (score >= 60 && breakdown.type > 15 && breakdown.purpose > 10) {
      return 'medium'
    }
    return 'low'
  }

  private generateRecommendations(
    property: PropertyData, 
    lead: LeadData, 
    breakdown: any, 
    recommendations: string[]
  ): void {
    // Recomendações baseadas no score
    if (breakdown.price < 15) {
      recommendations.push('Considere negociar o preço ou mostrar opções de financiamento')
    }

    if (breakdown.location < 10) {
      recommendations.push('Destaque a proximidade com pontos de interesse mencionados pelo lead')
    }

    if (breakdown.characteristics < 5) {
      recommendations.push('Enfatize as características que mais se alinham com as necessidades do lead')
    }

    if (lead.purchase_timeline === 'imediato') {
      recommendations.push('Priorize este lead - demonstra urgência alta')
    }

    if (lead.buyer_status === '1ª viagem') {
      recommendations.push('Prepare material educativo sobre o processo de compra')
    }

    if (lead.payment_method === 'financiamento') {
      recommendations.push('Tenha informações sobre financiamento disponíveis')
    }
  }

  private formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0
    }).format(value)
  }

  /**
   * Matching em lote para múltiplas propriedades/leads
   */
  async batchMatching(
    properties: PropertyData[], 
    leads: LeadData[], 
    minScore: number = 50
  ): Promise<Array<{ property: PropertyData; lead: LeadData; match: MatchResult }>> {
    const matches: Array<{ property: PropertyData; lead: LeadData; match: MatchResult }> = []

    for (const property of properties) {
      for (const lead of leads) {
        const match = await this.calculateMatch(property, lead)
        
        if (match.score >= minScore) {
          matches.push({ property, lead, match })
        }
      }
    }

    // Ordenar por score
    return matches.sort((a, b) => b.match.score - a.match.score)
  }
}
