import OpenAI from 'openai'
import { AIProvider, AIRequest, AIResponse } from './types'

export class OpenAIProvider {
  private client: OpenAI
  private config: AIProvider

  constructor(config: AIProvider) {
    this.config = config
    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseUrl,
    })
  }

  async generateResponse(request: AIRequest): Promise<AIResponse> {
    const startTime = Date.now()
    
    try {
      const completion = await this.client.chat.completions.create({
        model: this.config.model,
        messages: [
          {
            role: 'system',
            content: request.context || 'Você é um assistente especializado em vendas imobiliárias.',
          },
          {
            role: 'user',
            content: request.prompt,
          },
        ],
        max_tokens: request.maxTokens || this.config.maxTokens,
        temperature: request.temperature || this.config.temperature,
      })

      const content = completion.choices[0]?.message?.content || ''
      const tokensUsed = completion.usage?.total_tokens || 0
      const latency = Date.now() - startTime
      const cost = tokensUsed * this.config.costPerToken

      return {
        content,
        tokensUsed,
        cost,
        latency,
        provider: this.config.name,
        model: this.config.model,
        metadata: {
          finishReason: completion.choices[0]?.finish_reason,
          usage: completion.usage,
        },
      }
    } catch (error) {
      throw new Error(`OpenAI API error: ${error}`)
    }
  }
}

export class AnthropicProvider {
  private config: AIProvider

  constructor(config: AIProvider) {
    this.config = config
  }

  async generateResponse(request: AIRequest): Promise<AIResponse> {
    const startTime = Date.now()
    
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.config.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: this.config.model,
          max_tokens: request.maxTokens || this.config.maxTokens,
          temperature: request.temperature || this.config.temperature,
          messages: [
            {
              role: 'user',
              content: `${request.context || 'Você é um assistente especializado em vendas imobiliárias.'}\n\n${request.prompt}`,
            },
          ],
        }),
      })

      if (!response.ok) {
        throw new Error(`Anthropic API error: ${response.statusText}`)
      }

      const data = await response.json()
      const content = data.content[0]?.text || ''
      const tokensUsed = data.usage?.input_tokens + data.usage?.output_tokens || 0
      const latency = Date.now() - startTime
      const cost = tokensUsed * this.config.costPerToken

      return {
        content,
        tokensUsed,
        cost,
        latency,
        provider: this.config.name,
        model: this.config.model,
        metadata: {
          usage: data.usage,
        },
      }
    } catch (error) {
      throw new Error(`Anthropic API error: ${error}`)
    }
  }
}

export class GoogleAIProvider {
  private config: AIProvider

  constructor(config: AIProvider) {
    this.config = config
  }

  async generateResponse(request: AIRequest): Promise<AIResponse> {
    const startTime = Date.now()
    
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${this.config.model}:generateContent?key=${this.config.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${request.context || 'Você é um assistente especializado em vendas imobiliárias.'}\n\n${request.prompt}`,
                },
              ],
            },
          ],
          generationConfig: {
            maxOutputTokens: request.maxTokens || this.config.maxTokens,
            temperature: request.temperature || this.config.temperature,
          },
        }),
      })

      if (!response.ok) {
        throw new Error(`Google AI API error: ${response.statusText}`)
      }

      const data = await response.json()
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
      const tokensUsed = data.usageMetadata?.totalTokenCount || 0
      const latency = Date.now() - startTime
      const cost = tokensUsed * this.config.costPerToken

      return {
        content,
        tokensUsed,
        cost,
        latency,
        provider: this.config.name,
        model: this.config.model,
        metadata: {
          usage: data.usageMetadata,
        },
      }
    } catch (error) {
      throw new Error(`Google AI API error: ${error}`)
    }
  }
}

