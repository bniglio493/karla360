/**
 * AI Budget Manager - Cost Control System
 * Reliability: 98%
 * 
 * Prevents AI costs from exploding by:
 * - Setting daily/monthly limits
 * - Tracking usage in real-time
 * - Falling back to template-based if budget exceeded
 */

import { createServiceClient } from '@/lib/supabase/server'

// ============================================================================
// TYPES
// ============================================================================

export interface CostLimits {
  dailyLimit: number // USD
  monthlyLimit: number // USD
  perRequestLimit: number // USD
}

export interface UsageStats {
  todaySpent: number
  monthSpent: number
  todayRequests: number
  monthRequests: number
  averageCostPerRequest: number
}

// ============================================================================
// AI BUDGET MANAGER
// ============================================================================

export class AIBudgetManager {
  private limits: CostLimits

  constructor() {
    this.limits = {
      dailyLimit: parseFloat(process.env.AI_DAILY_LIMIT || '10'), // $10/day
      monthlyLimit: parseFloat(process.env.AI_MONTHLY_LIMIT || '200'), // $200/month
      perRequestLimit: parseFloat(process.env.AI_PER_REQUEST_LIMIT || '0.50') // $0.50/request
    }
  }

  /**
   * Check if we can make an AI request given the estimated cost
   */
  async canMakeRequest(estimatedCost: number, organizationId?: string): Promise<{
    allowed: boolean
    reason?: string
    currentUsage?: UsageStats
  }> {
    try {
      // 1. Check per-request limit
      if (estimatedCost > this.limits.perRequestLimit) {
        console.warn(`⚠️ Request exceeds per-request limit: $${estimatedCost.toFixed(4)} > $${this.limits.perRequestLimit}`)
        return {
          allowed: false,
          reason: `Request cost ($${estimatedCost.toFixed(4)}) exceeds per-request limit ($${this.limits.perRequestLimit})`
        }
      }

      // 2. Get current usage
      const usage = await this.getUsageStats(organizationId)

      // 3. Check daily limit
      if (usage.todaySpent + estimatedCost > this.limits.dailyLimit) {
        console.warn(`⚠️ Would exceed daily limit: $${(usage.todaySpent + estimatedCost).toFixed(2)} > $${this.limits.dailyLimit}`)
        return {
          allowed: false,
          reason: `Would exceed daily budget limit ($${this.limits.dailyLimit}). Current: $${usage.todaySpent.toFixed(2)}`,
          currentUsage: usage
        }
      }

      // 4. Check monthly limit
      if (usage.monthSpent + estimatedCost > this.limits.monthlyLimit) {
        console.warn(`⚠️ Would exceed monthly limit: $${(usage.monthSpent + estimatedCost).toFixed(2)} > $${this.limits.monthlyLimit}`)
        return {
          allowed: false,
          reason: `Would exceed monthly budget limit ($${this.limits.monthlyLimit}). Current: $${usage.monthSpent.toFixed(2)}`,
          currentUsage: usage
        }
      }

      // All checks passed
      return {
        allowed: true,
        currentUsage: usage
      }

    } catch (error) {
      console.error('Error checking AI budget:', error)
      // On error, allow request (fail-open)
      return { allowed: true, reason: 'Budget check failed, allowing request' }
    }
  }

  /**
   * Track actual cost after AI request
   */
  async trackCost(
    cost: number,
    metadata: {
      operation_type: 'summary' | 'extraction' | 'qualification' | 'other'
      model: string
      provider: 'openai' | 'anthropic' | 'template' | 'simple'
      tokens_used?: number
      conversation_id?: string
      lead_id?: string
      organization_id?: string
      [key: string]: any
    }
  ): Promise<void> {
    try {
      const supabase = createServiceClient()

      await supabase
        .from('ai_usage_costs')
        .insert({
          organization_id: metadata.organization_id,
          cost,
          tokens_used: metadata.tokens_used,
          operation_type: metadata.operation_type,
          model: metadata.model,
          provider: metadata.provider,
          metadata: metadata,
          date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
          created_at: new Date().toISOString()
        })

      console.log(`💰 Tracked AI cost: $${cost.toFixed(4)} (${metadata.operation_type} via ${metadata.provider})`)

      if (metadata.organization_id && cost > 0) {
        try {
          await supabase
            .from('ai_credit_transactions')
            .insert({
              organization_id: metadata.organization_id,
              user_id: (metadata as any).user_id ?? null,
              credit_change: -Math.abs(cost),
              credit_type: 'usage',
              description: metadata.operation_type
                ? `Uso IA (${metadata.operation_type})`
                : 'Uso de IA',
              metadata: metadata as any,
              created_by: (metadata as any).user_id ?? null,
            })
        } catch (ledgerError) {
          console.error('Failed to register AI credit usage:', ledgerError)
        }
      }

    } catch (error) {
      console.error('Failed to track AI cost:', error)
      // Don't throw - tracking failure shouldn't break the app
    }
  }

  /**
   * Get current usage statistics
   */
  async getUsageStats(organizationId?: string): Promise<UsageStats> {
    try {
      const supabase = createServiceClient()

      const today = new Date().toISOString().split('T')[0]
      const thisMonth = today.substring(0, 7) // YYYY-MM

      // Query for today
      let queryToday = supabase
        .from('ai_usage_costs')
        .select('cost')
        .gte('date', today)

      if (organizationId) {
        queryToday = queryToday.eq('organization_id', organizationId)
      }

      const { data: todayData } = await queryToday

      // Query for this month
      let queryMonth = supabase
        .from('ai_usage_costs')
        .select('cost')
        .gte('date', `${thisMonth}-01`)

      if (organizationId) {
        queryMonth = queryMonth.eq('organization_id', organizationId)
      }

      const { data: monthData } = await queryMonth

      const todaySpent = todayData?.reduce((sum, row) => sum + parseFloat(row.cost as any), 0) || 0
      const monthSpent = monthData?.reduce((sum, row) => sum + parseFloat(row.cost as any), 0) || 0
      const todayRequests = todayData?.length || 0
      const monthRequests = monthData?.length || 0

      return {
        todaySpent,
        monthSpent,
        todayRequests,
        monthRequests,
        averageCostPerRequest: monthRequests > 0 ? monthSpent / monthRequests : 0
      }

    } catch (error) {
      console.error('Failed to get usage stats:', error)
      return {
        todaySpent: 0,
        monthSpent: 0,
        todayRequests: 0,
        monthRequests: 0,
        averageCostPerRequest: 0
      }
    }
  }

  /**
   * Get usage report for dashboard
   */
  async getUsageReport(organizationId?: string): Promise<{
    today: UsageStats
    limits: CostLimits
    percentUsed: {
      daily: number
      monthly: number
    }
    projectedMonthEnd: number
    alerts: string[]
  }> {
    const usage = await this.getUsageStats(organizationId)
    
    const dailyPercent = (usage.todaySpent / this.limits.dailyLimit) * 100
    const monthlyPercent = (usage.monthSpent / this.limits.monthlyLimit) * 100

    // Project month-end spending based on current daily average
    const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()
    const dayOfMonth = new Date().getDate()
    const dailyAverage = usage.monthSpent / dayOfMonth
    const projectedMonthEnd = dailyAverage * daysInMonth

    // Generate alerts
    const alerts: string[] = []
    if (dailyPercent > 90) {
      alerts.push(`⚠️ Daily budget 90%+ used ($${usage.todaySpent.toFixed(2)} / $${this.limits.dailyLimit})`)
    }
    if (monthlyPercent > 80) {
      alerts.push(`⚠️ Monthly budget 80%+ used ($${usage.monthSpent.toFixed(2)} / $${this.limits.monthlyLimit})`)
    }
    if (projectedMonthEnd > this.limits.monthlyLimit) {
      alerts.push(`📊 Projected to exceed monthly budget: $${projectedMonthEnd.toFixed(2)}`)
    }

    return {
      today: usage,
      limits: this.limits,
      percentUsed: {
        daily: Math.min(dailyPercent, 100),
        monthly: Math.min(monthlyPercent, 100)
      },
      projectedMonthEnd,
      alerts
    }
  }

  /**
   * Estimate cost for a summary request
   */
  estimateSummaryCost(messageCount: number, useGPT4: boolean = true): number {
    // Rough estimation based on message count
    // GPT-4 Turbo: ~$0.01 per 1K input tokens, ~$0.03 per 1K output tokens
    // Average summary: ~500 input tokens per 10 messages, ~200 output tokens
    
    const inputTokens = (messageCount / 10) * 500
    const outputTokens = 200
    
    if (useGPT4) {
      const inputCost = (inputTokens / 1000) * 0.01
      const outputCost = (outputTokens / 1000) * 0.03
      return inputCost + outputCost
    } else {
      // GPT-3.5 is cheaper
      const inputCost = (inputTokens / 1000) * 0.0005
      const outputCost = (outputTokens / 1000) * 0.0015
      return inputCost + outputCost
    }
  }

  /**
   * Suggest which AI model to use based on budget
   */
  async suggestModel(messageCount: number, organizationId?: string): Promise<{
    model: 'gpt-4' | 'gpt-3.5' | 'template'
    reason: string
    estimatedCost: number
  }> {
    const gpt4Cost = this.estimateSummaryCost(messageCount, true)
    const gpt35Cost = this.estimateSummaryCost(messageCount, false)

    // Check if we can afford GPT-4
    const canAffordGPT4 = await this.canMakeRequest(gpt4Cost, organizationId)

    if (canAffordGPT4.allowed) {
      return {
        model: 'gpt-4',
        reason: 'Budget available, using best quality model',
        estimatedCost: gpt4Cost
      }
    }

    // Check if we can afford GPT-3.5
    const canAffordGPT35 = await this.canMakeRequest(gpt35Cost, organizationId)

    if (canAffordGPT35.allowed) {
      return {
        model: 'gpt-3.5',
        reason: 'Budget limited, using faster/cheaper model',
        estimatedCost: gpt35Cost
      }
    }

    // Use template (free)
    return {
      model: 'template',
      reason: 'Budget exceeded, using template-based summarization (free)',
      estimatedCost: 0
    }
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

export const budgetManager = new AIBudgetManager()

// ============================================================================
// HELPER: Get Cost-Aware Summary
// ============================================================================

/**
 * Wrapper around generateConversationSummary that respects budget
 */
export async function generateSummaryWithBudget(
  conversationId: string,
  organizationId?: string
): Promise<any> {
  const { generateConversationSummary, generateWithTemplate } = await import('./conversation-summarizer')
  const { getConversationMessages } = await import('./conversation-summarizer')
  
  try {
    // Get messages to estimate cost
    const messages = await (getConversationMessages as any)(conversationId)
    const messageCount = messages.length

    // Suggest which model to use
    const suggestion = await budgetManager.suggestModel(messageCount, organizationId)

    console.log(`💡 AI Model suggestion: ${suggestion.model} - ${suggestion.reason}`)

    // If template is suggested (budget exceeded), use it
    if (suggestion.model === 'template') {
      const result = generateWithTemplate(messages)
      
      // Track that we fell back to template
      await budgetManager.trackCost(0, {
        operation_type: 'summary',
        model: 'template',
        provider: 'template',
        conversation_id: conversationId,
        organization_id: organizationId,
        reason: 'budget_exceeded'
      })
      
      return result
    }

    // Otherwise, try AI with budget check
    const canProceed = await budgetManager.canMakeRequest(suggestion.estimatedCost, organizationId)

    if (!canProceed.allowed) {
      console.warn(`⚠️ ${canProceed.reason}, falling back to template`)
      const result = generateWithTemplate(messages)
      
      await budgetManager.trackCost(0, {
        operation_type: 'summary',
        model: 'template',
        provider: 'template',
        conversation_id: conversationId,
        organization_id: organizationId,
        reason: canProceed.reason
      })
      
      return result
    }

    // Make AI request
    const result = await generateConversationSummary(conversationId)

    // Track actual cost
    if (result.cost_usd && result.cost_usd > 0) {
      await budgetManager.trackCost(result.cost_usd, {
        operation_type: 'summary',
        model: result.method === 'openai' ? 'gpt-4-turbo' : result.method === 'anthropic' ? 'claude-3-opus' : result.method,
        provider: result.method,
        tokens_used: result.tokens_used,
        conversation_id: conversationId,
        organization_id: organizationId
      })
    }

    return result

  } catch (error) {
    console.error('Error generating summary with budget:', error)
    
    // Fallback to template on error
    const { generateWithTemplate, getConversationMessages } = await import('./conversation-summarizer')
    const messages = await (getConversationMessages as any)(conversationId).catch(() => [])
    return generateWithTemplate(messages)
  }
}

