export interface AIProvider {
  name: string
  apiKey: string
  baseUrl?: string
  model: string
  maxTokens: number
  temperature: number
  costPerToken: number
  latency: number
  quality: number
  privacy: 'high' | 'medium' | 'low'
}

export interface AIRequest {
  prompt: string
  context?: string
  maxTokens?: number
  temperature?: number
  organizationId: string
  userId: string
  metadata?: Record<string, any>
}

export interface AIResponse {
  content: string
  tokensUsed: number
  cost: number
  latency: number
  provider: string
  model: string
  metadata?: Record<string, any>
}

export interface LeadQualification {
  score: number
  intent: 'BUY' | 'RENT' | 'INVEST' | 'UNKNOWN'
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE'
  summary: string
  insights: {
    budget?: string
    timeline?: string
    preferences?: string[]
    objections?: string[]
    nextSteps?: string[]
  }
  confidence: number
}

export interface MessageSummary {
  keyPoints: string[]
  actionItems: string[]
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE'
  urgency: 'LOW' | 'MEDIUM' | 'HIGH'
  nextBestAction: string
  suggestedResponse?: string
}

export interface CoachRecommendation {
  type: 'TASK' | 'FOLLOW_UP' | 'MEETING' | 'PROPOSAL' | 'NEGOTIATION'
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  title: string
  description: string
  dueDate?: Date
  contactId?: string
  leadId?: string
  propertyId?: string
  estimatedImpact: number
  confidence: number
}

export interface AIInsight {
  type: 'LEAD_QUALIFICATION' | 'MESSAGE_SUMMARY' | 'COACH_RECOMMENDATION' | 'MARKET_ANALYSIS'
  data: LeadQualification | MessageSummary | CoachRecommendation | any
  createdAt: Date
  organizationId: string
  userId: string
  metadata?: Record<string, any>
}

export interface AIRun {
  id: string
  organizationId: string
  userId: string
  type: string
  input: Record<string, any>
  output: Record<string, any>
  provider: string
  model: string
  tokensUsed: number
  cost: number
  latency: number
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED'
  error?: string
  createdAt: Date
  completedAt?: Date
}

