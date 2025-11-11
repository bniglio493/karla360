import { AIProvider, AIRequest, AIResponse, LeadQualification, MessageSummary, CoachRecommendation } from './types'
import { OpenAIProvider, AnthropicProvider, GoogleAIProvider } from './providers'

export class AIRouter {
  private providers: Map<string, OpenAIProvider | AnthropicProvider | GoogleAIProvider> = new Map()
  private defaultProvider: string

  constructor() {
    this.initializeProviders()
    this.defaultProvider = 'openai'
  }

  private initializeProviders() {
    // OpenAI
    if (process.env.OPENAI_API_KEY) {
      const openaiConfig: AIProvider = {
        name: 'openai',
        apiKey: process.env.OPENAI_API_KEY,
        model: 'gpt-4-turbo-preview',
        maxTokens: 4000,
        temperature: 0.7,
        costPerToken: 0.00003,
        latency: 2000,
        quality: 9,
        privacy: 'medium',
      }
      this.providers.set('openai', new OpenAIProvider(openaiConfig))
    }

    // Anthropic
    if (process.env.ANTHROPIC_API_KEY) {
      const anthropicConfig: AIProvider = {
        name: 'anthropic',
        apiKey: process.env.ANTHROPIC_API_KEY,
        model: 'claude-3-sonnet-20240229',
        maxTokens: 4000,
        temperature: 0.7,
        costPerToken: 0.000015,
        latency: 1500,
        quality: 9,
        privacy: 'high',
      }
      this.providers.set('anthropic', new AnthropicProvider(anthropicConfig))
    }

    // Google AI
    if (process.env.GOOGLE_AI_API_KEY) {
      const googleConfig: AIProvider = {
        name: 'google',
        apiKey: process.env.GOOGLE_AI_API_KEY,
        model: 'gemini-pro',
        maxTokens: 4000,
        temperature: 0.7,
        costPerToken: 0.00001,
        latency: 1000,
        quality: 8,
        privacy: 'low',
      }
      this.providers.set('google', new GoogleAIProvider(googleConfig))
    }
  }

  async generateResponse(request: AIRequest, preferredProvider?: string): Promise<AIResponse> {
    const provider = preferredProvider || this.selectBestProvider(request)
    const aiProvider = this.providers.get(provider)
    
    if (!aiProvider) {
      throw new Error(`Provider ${provider} not available`)
    }

    return await aiProvider.generateResponse(request)
  }

  private selectBestProvider(request: AIRequest): string {
    const availableProviders = Array.from(this.providers.keys())
    
    if (availableProviders.length === 0) {
      throw new Error('No AI providers available')
    }

    if (availableProviders.length === 1) {
      return availableProviders[0]
    }

    // Simple selection logic - can be enhanced with more sophisticated routing
    const providerScores = availableProviders.map(provider => {
      const aiProvider = this.providers.get(provider)
      if (!aiProvider) return { provider, score: 0 }

      // Score based on quality, cost, and latency
      const qualityScore = (aiProvider as any).config.quality / 10
      const costScore = 1 - (aiProvider as any).config.costPerToken / 0.0001
      const latencyScore = 1 - (aiProvider as any).config.latency / 5000
      
      return {
        provider,
        score: (qualityScore * 0.5) + (costScore * 0.3) + (latencyScore * 0.2)
      }
    })

    return providerScores.sort((a, b) => b.score - a.score)[0].provider
  }

  async qualifyLead(messages: string[], contactInfo: any): Promise<LeadQualification> {
    const prompt = `
Analise as seguintes mensagens de um potencial cliente imobiliário e forneça uma qualificação detalhada:

Mensagens:
${messages.join('\n\n')}

Informações do contato:
${JSON.stringify(contactInfo, null, 2)}

Forneça uma resposta em JSON com:
- score: número de 0-100 (probabilidade de conversão)
- intent: "BUY", "RENT", "INVEST" ou "UNKNOWN"
- sentiment: "POSITIVE", "NEUTRAL" ou "NEGATIVE"
- summary: resumo em português das principais informações
- insights: objeto com budget, timeline, preferences, objections, nextSteps
- confidence: número de 0-1 (confiança na análise)
`

    const response = await this.generateResponse({
      prompt,
      organizationId: contactInfo.organizationId,
      userId: contactInfo.userId,
      temperature: 0.3,
    })

    try {
      const parsed = JSON.parse(response.content)
      return {
        score: parsed.score,
        intent: parsed.intent,
        sentiment: parsed.sentiment,
        summary: parsed.summary,
        insights: parsed.insights,
        confidence: parsed.confidence,
      }
    } catch (error) {
      // Fallback parsing
      return {
        score: 50,
        intent: 'UNKNOWN',
        sentiment: 'NEUTRAL',
        summary: response.content,
        insights: {},
        confidence: 0.5,
      }
    }
  }

  async summarizeMessage(message: string, context?: string): Promise<MessageSummary> {
    const prompt = `
Resuma a seguinte mensagem de um cliente imobiliário:

Mensagem: ${message}
${context ? `\nContexto: ${context}` : ''}

Forneça uma resposta em JSON com:
- keyPoints: array de pontos principais
- actionItems: array de ações necessárias
- sentiment: "POSITIVE", "NEUTRAL" ou "NEGATIVE"
- urgency: "LOW", "MEDIUM" ou "HIGH"
- nextBestAction: próxima ação recomendada
- suggestedResponse: resposta sugerida (opcional)
`

    const response = await this.generateResponse({
      prompt,
      organizationId: context?.organizationId || '',
      userId: context?.userId || '',
      temperature: 0.3,
    })

    try {
      const parsed = JSON.parse(response.content)
      return {
        keyPoints: parsed.keyPoints || [],
        actionItems: parsed.actionItems || [],
        sentiment: parsed.sentiment || 'NEUTRAL',
        urgency: parsed.urgency || 'LOW',
        nextBestAction: parsed.nextBestAction || '',
        suggestedResponse: parsed.suggestedResponse,
      }
    } catch (error) {
      return {
        keyPoints: [response.content],
        actionItems: [],
        sentiment: 'NEUTRAL',
        urgency: 'LOW',
        nextBestAction: 'Analisar mensagem',
      }
    }
  }

  async getCoachRecommendation(leadData: any, context: any): Promise<CoachRecommendation[]> {
    const prompt = `
Com base nos dados do lead e contexto atual, recomende as próximas ações:

Dados do lead:
${JSON.stringify(leadData, null, 2)}

Contexto:
${JSON.stringify(context, null, 2)}

Forneça uma resposta em JSON com array de recomendações:
- type: "TASK", "FOLLOW_UP", "MEETING", "PROPOSAL", "NEGOTIATION"
- priority: "LOW", "MEDIUM", "HIGH", "URGENT"
- title: título da ação
- description: descrição detalhada
- dueDate: data sugerida (ISO string)
- estimatedImpact: número de 1-10 (impacto esperado)
- confidence: número de 0-1 (confiança na recomendação)
`

    const response = await this.generateResponse({
      prompt,
      organizationId: context.organizationId,
      userId: context.userId,
      temperature: 0.4,
    })

    try {
      const parsed = JSON.parse(response.content)
      return (parsed.recommendations || []).map((rec: any) => ({
        type: rec.type,
        priority: rec.priority,
        title: rec.title,
        description: rec.description,
        dueDate: rec.dueDate ? new Date(rec.dueDate) : undefined,
        contactId: leadData.contactId,
        leadId: leadData.leadId,
        propertyId: leadData.propertyId,
        estimatedImpact: rec.estimatedImpact || 5,
        confidence: rec.confidence || 0.7,
      }))
    } catch (error) {
      return [{
        type: 'TASK',
        priority: 'MEDIUM',
        title: 'Analisar lead',
        description: 'Revisar informações do lead e planejar próximos passos',
        estimatedImpact: 5,
        confidence: 0.5,
      }]
    }
  }
}

export const aiRouter = new AIRouter()

