import { LeadWithDetails } from '@/hooks/use-leads'

export interface LeadScoringFactors {
  // Fatores de Engajamento
  responseTime: number // horas para responder
  messageCount: number // número de mensagens trocadas
  lastActivity: number // dias desde última atividade
  
  // Fatores de Qualificação
  budgetMatch: boolean // orçamento compatível com propriedades
  timelineMatch: boolean // timeline compatível
  locationMatch: boolean // localização desejada disponível
  
  // Fatores de Comportamento
  sourceQuality: number // qualidade da fonte (1-10)
  intentClarity: number // clareza da intenção (1-10)
  urgencyLevel: number // nível de urgência (1-10)
  
  // Fatores de Dados
  dataCompleteness: number // completude dos dados (0-1)
  contactFrequency: number // frequência de contato
  propertyViews: number // visualizações de propriedades
}

export interface ScoringResult {
  score: number
  confidence: number
  factors: {
    engagement: number
    qualification: number
    behavior: number
    data: number
  }
  recommendations: string[]
  nextActions: string[]
}

export function calculateLeadScore(lead: LeadWithDetails, factors: LeadScoringFactors): ScoringResult {
  // Calcular score por categoria (0-100)
  const engagementScore = calculateEngagementScore(factors)
  const qualificationScore = calculateQualificationScore(factors)
  const behaviorScore = calculateBehaviorScore(factors)
  const dataScore = calculateDataScore(factors)
  
  // Pesos para cada categoria
  const weights = {
    engagement: 0.3,
    qualification: 0.4,
    behavior: 0.2,
    data: 0.1
  }
  
  // Score final ponderado
  const finalScore = Math.round(
    engagementScore * weights.engagement +
    qualificationScore * weights.qualification +
    behaviorScore * weights.behavior +
    dataScore * weights.data
  )
  
  // Calcular confiança baseada na completude dos dados
  const confidence = Math.min(95, Math.max(60, factors.dataCompleteness * 100))
  
  // Gerar recomendações
  const recommendations = generateRecommendations(lead, factors, {
    engagement: engagementScore,
    qualification: qualificationScore,
    behavior: behaviorScore,
    data: dataScore
  })
  
  // Gerar próximas ações
  const nextActions = generateNextActions(lead, factors, finalScore)
  
  return {
    score: Math.max(0, Math.min(100, finalScore)),
    confidence,
    factors: {
      engagement: engagementScore,
      qualification: qualificationScore,
      behavior: behaviorScore,
      data: dataScore
    },
    recommendations,
    nextActions
  }
}

function calculateEngagementScore(factors: LeadScoringFactors): number {
  let score = 50 // Base score
  
  // Response time (quanto menor, melhor)
  if (factors.responseTime <= 1) score += 20
  else if (factors.responseTime <= 4) score += 15
  else if (factors.responseTime <= 24) score += 10
  else if (factors.responseTime <= 72) score += 5
  else score -= 10
  
  // Message count (mais mensagens = mais engajamento)
  if (factors.messageCount >= 10) score += 15
  else if (factors.messageCount >= 5) score += 10
  else if (factors.messageCount >= 2) score += 5
  else score -= 5
  
  // Last activity (quanto mais recente, melhor)
  if (factors.lastActivity <= 1) score += 15
  else if (factors.lastActivity <= 3) score += 10
  else if (factors.lastActivity <= 7) score += 5
  else if (factors.lastActivity <= 14) score -= 5
  else score -= 15
  
  return Math.max(0, Math.min(100, score))
}

function calculateQualificationScore(factors: LeadScoringFactors): number {
  let score = 30 // Base score
  
  // Budget match
  if (factors.budgetMatch) score += 25
  else score -= 10
  
  // Timeline match
  if (factors.timelineMatch) score += 20
  else score -= 5
  
  // Location match
  if (factors.locationMatch) score += 15
  else score -= 5
  
  return Math.max(0, Math.min(100, score))
}

function calculateBehaviorScore(factors: LeadScoringFactors): number {
  let score = 40 // Base score
  
  // Source quality
  score += (factors.sourceQuality - 5) * 6 // -30 to +30
  
  // Intent clarity
  score += (factors.intentClarity - 5) * 4 // -20 to +20
  
  // Urgency level
  score += (factors.urgencyLevel - 5) * 2 // -10 to +10
  
  return Math.max(0, Math.min(100, score))
}

function calculateDataScore(factors: LeadScoringFactors): number {
  let score = 0
  
  // Data completeness
  score += factors.dataCompleteness * 40
  
  // Contact frequency
  if (factors.contactFrequency >= 5) score += 30
  else if (factors.contactFrequency >= 3) score += 20
  else if (factors.contactFrequency >= 1) score += 10
  
  // Property views
  if (factors.propertyViews >= 10) score += 30
  else if (factors.propertyViews >= 5) score += 20
  else if (factors.propertyViews >= 1) score += 10
  
  return Math.max(0, Math.min(100, score))
}

function generateRecommendations(
  lead: LeadWithDetails, 
  factors: LeadScoringFactors, 
  scores: { engagement: number; qualification: number; behavior: number; data: number }
): string[] {
  const recommendations: string[] = []
  
  if (scores.engagement < 60) {
    recommendations.push('Aumentar frequência de contato com o lead')
    recommendations.push('Enviar conteúdo personalizado para reengajar')
  }
  
  if (scores.qualification < 70) {
    recommendations.push('Qualificar melhor o orçamento e timeline')
    recommendations.push('Apresentar propriedades mais alinhadas')
  }
  
  if (scores.behavior < 50) {
    recommendations.push('Investigar melhor a intenção do cliente')
    recommendations.push('Melhorar a qualidade da comunicação')
  }
  
  if (scores.data < 60) {
    recommendations.push('Coletar mais informações do lead')
    recommendations.push('Completar perfil com dados adicionais')
  }
  
  if (factors.responseTime > 24) {
    recommendations.push('Melhorar tempo de resposta')
  }
  
  if (factors.messageCount < 3) {
    recommendations.push('Iniciar conversa mais ativa')
  }
  
  return recommendations
}

function generateNextActions(
  lead: LeadWithDetails, 
  factors: LeadScoringFactors, 
  score: number
): string[] {
  const actions: string[] = []
  
  if (score >= 80) {
    actions.push('Agendar reunião presencial')
    actions.push('Enviar proposta comercial')
    actions.push('Conectar com gerente de vendas')
  } else if (score >= 60) {
    actions.push('Fazer follow-up em 24h')
    actions.push('Enviar materiais de qualificação')
    actions.push('Agendar call de qualificação')
  } else if (score >= 40) {
    actions.push('Enviar conteúdo educativo')
    actions.push('Fazer follow-up em 48h')
    actions.push('Qualificar melhor o lead')
  } else {
    actions.push('Nurturing com conteúdo')
    actions.push('Requalificar em 1 semana')
    actions.push('Analisar viabilidade')
  }
  
  return actions
}

// Função para extrair fatores automaticamente de um lead
export function extractScoringFactors(lead: LeadWithDetails): LeadScoringFactors {
  // Valores padrão - em produção, estes seriam calculados baseados em dados reais
  return {
    responseTime: 2, // horas
    messageCount: 3,
    lastActivity: 1, // dias
    budgetMatch: true,
    timelineMatch: true,
    locationMatch: true,
    sourceQuality: 7,
    intentClarity: 8,
    urgencyLevel: 6,
    dataCompleteness: 0.8,
    contactFrequency: 2,
    propertyViews: 5
  }
}

// Função principal para scoring automático
export function autoScoreLead(lead: LeadWithDetails): ScoringResult {
  const factors = extractScoringFactors(lead)
  return calculateLeadScore(lead, factors)
}
