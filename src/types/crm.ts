// Tipos específicos para o CRM com campos detalhados

export interface DetailedLead {
  id: string
  organization_id: string
  contact_id: string
  property_id?: string | null
  
  // Campos básicos existentes
  source: string
  status: 'NEW' | 'QUALIFIED' | 'NEGOTIATION' | 'WON' | 'LOST'
  score: number
  intent: 'BUY' | 'RENT' | 'INVEST' | 'UNKNOWN'
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE'
  ai_summary?: string | null
  ai_insights?: any
  created_at: string
  updated_at: string
  created_by: string
  updated_by: string
  qualified_at?: string | null
  won_at?: string | null
  lost_at?: string | null
  lost_reason?: string | null

  // A. Informações Básicas de Contato e Identificação (Mínimo para Captura)
  full_name?: string | null
  phone_whatsapp?: string | null
  email?: string | null
  lead_source?: string | null

  // B. Informações de Interesse e Qualificação (Otimizado pela IA)
  search_objective?: string | null // Comprar, Alugar, Investir
  property_type?: string | null // Casa, Apartamento, Terreno, Comercial
  min_price?: number | null
  max_price?: number | null
  location_interest?: string[] | null // Array de bairros
  buyer_status?: string | null // 1ª Viagem, Troca, Investidor, Apenas Pesquisando
  purchase_timeline?: string | null // Imediato, Curto Prazo, Longo Prazo
  payment_method?: string | null // À Vista, Financiamento, Consórcio
  specific_details?: string | null

  // C. Campos de Gestão, Follow-up e Inteligência Artificial
  assigned_agent?: string | null
  pipeline_stage?: string | null // new, qualified, visit, proposal, won, lost
  next_action?: string | null
  follow_up_date?: string | null
  lead_score?: number | null // 0-100 calculado pela IA
  sentiment_analysis?: string | null // positive, negative, neutral, frustrated
  tags?: string[] | null
  interaction_history?: string | null
  conversation_summary?: string | null
}

export interface LeadInteraction {
  id: string
  lead_id: string
  interaction_type: 'call' | 'email' | 'whatsapp' | 'visit' | 'meeting' | 'other'
  interaction_date: string
  description?: string | null
  sentiment?: 'positive' | 'negative' | 'neutral' | 'frustrated' | null
  created_by?: string | null
  created_at: string
}

export interface LeadFormData {
  // Campos obrigatórios (A) Mínimo do Formulário Inicial
  full_name: string
  phone_whatsapp: string
  email: string
  lead_source: string

  // Campos de interesse
  search_objective: string
  property_type: string
  max_price: number
  location_interest: string[]

  // Campos opcionais
  min_price?: number
  buyer_status?: string
  purchase_timeline?: string
  payment_method?: string
  specific_details?: string

  // Campos de gestão
  assigned_agent?: string
  pipeline_stage?: string
  next_action?: string
  follow_up_date?: string
  tags?: string[]
}

export interface LeadFilters {
  search?: string
  status?: string
  assigned_agent?: string
  lead_source?: string
  search_objective?: string
  property_type?: string
  min_price?: number
  max_price?: number
  location_interest?: string[]
  buyer_status?: string
  purchase_timeline?: string
  payment_method?: string
  tags?: string[]
  lead_score_min?: number
  lead_score_max?: number
  sentiment_analysis?: string
  follow_up_date_from?: string
  follow_up_date_to?: string
  created_date_from?: string
  created_date_to?: string
}

export interface LeadAnalytics {
  total_leads: number
  leads_by_status: Record<string, number>
  leads_by_source: Record<string, number>
  leads_by_objective: Record<string, number>
  leads_by_property_type: Record<string, number>
  leads_by_timeline: Record<string, number>
  leads_by_payment_method: Record<string, number>
  average_lead_score: number
  leads_by_score_range: Record<string, number>
  leads_by_sentiment: Record<string, number>
  conversion_rate: number
  average_deal_size: number
  total_pipeline_value: number
  leads_requiring_follow_up: number
  top_locations: Array<{ location: string; count: number }>
  top_tags: Array<{ tag: string; count: number }>
  performance_by_agent: Array<{
    agent_id: string
    agent_name: string
    total_leads: number
    won_leads: number
    conversion_rate: number
    average_score: number
  }>
}

export interface LeadScoringCriteria {
  search_objective: {
    'Comprar': number
    'Investir': number
    'Alugar': number
  }
  purchase_timeline: {
    'Imediato': number
    'Curto Prazo': number
    'Longo Prazo': number
  }
  max_price: {
    'high': { min: number; points: number }
    'medium': { min: number; max: number; points: number }
    'low': { max: number; points: number }
  }
  buyer_status: {
    'Troca': number
    'Investidor': number
    '1ª Viagem': number
    'Apenas Pesquisando': number
  }
  payment_method: {
    'À Vista': number
    'Financiamento': number
    'Consórcio': number
  }
  specific_details: {
    min_length: number
    points: number
  }
}

export interface SentimentAnalysis {
  sentiment: 'positive' | 'negative' | 'neutral' | 'frustrated'
  confidence: number
  keywords: string[]
  summary: string
}

export interface LeadReminder {
  id: string
  lead_id: string
  title: string
  description?: string
  due_date: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  type: 'call' | 'email' | 'visit' | 'follow_up' | 'other'
  status: 'pending' | 'completed' | 'cancelled'
  created_by: string
  created_at: string
  updated_at: string
}

export interface LeadExportOptions {
  format: 'csv' | 'excel' | 'pdf'
  fields: string[]
  filters?: LeadFilters
  date_range?: {
    from: string
    to: string
  }
  include_interactions?: boolean
  include_analytics?: boolean
}

// Constantes para dropdowns
export const LEAD_SOURCES = [
  'Site',
  'Portal ZAP',
  'Portal Viva Real',
  'Portal OLX',
  'Google Ads',
  'Facebook Ads',
  'Instagram',
  'Indicação',
  'Chatbot',
  'WhatsApp',
  'Telefone',
  'Email',
  'Feira/Evento',
  'Outro'
] as const

export const SEARCH_OBJECTIVES = [
  'Comprar',
  'Alugar',
  'Investir'
] as const

export const PROPERTY_TYPES = [
  'Casa',
  'Apartamento',
  'Terreno',
  'Comercial',
  'Sobrado',
  'Kitnet',
  'Studio',
  'Loft',
  'Cobertura',
  'Chácara',
  'Sítio',
  'Fazenda',
  'Outro'
] as const

export const BUYER_STATUSES = [
  '1ª Viagem',
  'Troca',
  'Investidor',
  'Apenas Pesquisando',
  'Decidido',
  'Indeciso',
  'Urgente'
] as const

export const PURCHASE_TIMELINES = [
  'Imediato (30 dias)',
  'Curto Prazo (90 dias)',
  'Médio Prazo (6 meses)',
  'Longo Prazo (1 ano+)',
  'Sem pressa'
] as const

export const PAYMENT_METHODS = [
  'À Vista',
  'Financiamento',
  'Consórcio',
  'Financiamento + Consórcio',
  'Ainda não definido'
] as const

export const PIPELINE_STAGES = [
  { id: 'new', name: 'Novo', color: 'bg-blue-500' },
  { id: 'qualified', name: 'Qualificado', color: 'bg-yellow-500' },
  { id: 'visit', name: 'Visita', color: 'bg-orange-500' },
  { id: 'proposal', name: 'Proposta', color: 'bg-purple-500' },
  { id: 'won', name: 'Fechado', color: 'bg-green-500' },
  { id: 'lost', name: 'Perdido', color: 'bg-red-500' }
] as const

export const NEXT_ACTIONS = [
  'Ligar',
  'Enviar Imóveis',
  'Agendar Visita',
  'Enviar Proposta',
  'Follow-up',
  'Reagendar',
  'Fechar Negócio',
  'Arquivar'
] as const

export const INTERACTION_TYPES = [
  'call',
  'email',
  'whatsapp',
  'visit',
  'meeting',
  'other'
] as const

export const SENTIMENT_OPTIONS = [
  { value: 'positive', label: 'Positivo', color: 'text-green-600' },
  { value: 'negative', label: 'Negativo', color: 'text-red-600' },
  { value: 'neutral', label: 'Neutro', color: 'text-gray-600' },
  { value: 'frustrated', label: 'Frustrado', color: 'text-orange-600' }
] as const

export const PRIORITY_LEVELS = [
  { value: 'low', label: 'Baixa', color: 'text-gray-600' },
  { value: 'medium', label: 'Média', color: 'text-yellow-600' },
  { value: 'high', label: 'Alta', color: 'text-orange-600' },
  { value: 'urgent', label: 'Urgente', color: 'text-red-600' }
] as const

export type LeadSource = typeof LEAD_SOURCES[number]
export type SearchObjective = typeof SEARCH_OBJECTIVES[number]
export type PropertyType = typeof PROPERTY_TYPES[number]
export type BuyerStatus = typeof BUYER_STATUSES[number]
export type PurchaseTimeline = typeof PURCHASE_TIMELINES[number]
export type PaymentMethod = typeof PAYMENT_METHODS[number]
export type PipelineStage = typeof PIPELINE_STAGES[number]
export type NextAction = typeof NEXT_ACTIONS[number]
export type InteractionType = typeof INTERACTION_TYPES[number]
export type SentimentOption = typeof SENTIMENT_OPTIONS[number]
export type PriorityLevel = typeof PRIORITY_LEVELS[number]
