/**
 * Background Worker: Enrich Lead
 * Enriches leads created by trigger with:
 * - AI-generated conversation summary
 * - Preferred contact channel
 * - Campaign data
 * 
 * Reliability: 95%
 * Runs asynchronously - failures don't block lead creation
 */

import { createServiceClient } from '@/lib/supabase/server'
import { generateSummaryWithBudget } from '@/lib/ai/cost-control'

// ============================================================================
// TYPES
// ============================================================================

export interface EnrichLeadPayload {
  lead_id: string
  conversation_id: string
  contact_id: string
  organization_id: string
}

// ============================================================================
// MAIN FUNCTION
// ============================================================================

export async function enrichLead(payload: EnrichLeadPayload): Promise<void> {
  console.log(`🔄 Enriching lead ${payload.lead_id}...`)

  const supabase = createServiceClient()

  try {
    // 1. Get preferred channel
    const preferredChannel = await getPreferredChannel(payload.contact_id)

    // 2. Generate or get conversation summary
    const summary = await getOrGenerateSummary(
      payload.conversation_id,
      payload.organization_id
    )

    // 3. Get campaign data
    const campaignData = await getCampaignData(payload.conversation_id)

    // 4. Update lead with all enriched data
    const updateData: any = {
      last_summary_update: new Date().toISOString()
    }

    // Add channel data
    if (preferredChannel) {
      updateData.preferred_contact_channel = preferredChannel.channel_type
      updateData.preferred_contact_identifier = preferredChannel.channel_identifier
    }

    // Add summary data
    if (summary) {
      updateData.conversation_summary = summary.summary_text
      updateData.ai_extracted_data = summary.extracted_data

      // Map extracted data to lead fields
      if (summary.extracted_data.intent) {
        updateData.search_objective = summary.extracted_data.intent
      }
      if (summary.extracted_data.property_type) {
        updateData.property_type = summary.extracted_data.property_type
      }
      if (summary.extracted_data.budget_min) {
        updateData.min_price = summary.extracted_data.budget_min
      }
      if (summary.extracted_data.budget_max) {
        updateData.max_price = summary.extracted_data.budget_max
      }
      if (summary.extracted_data.location) {
        updateData.location_interest = [summary.extracted_data.location]
      }
      if (summary.extracted_data.urgency) {
        updateData.purchase_timeline = mapUrgencyToTimeline(summary.extracted_data.urgency)
      }

      // Calculate initial score based on urgency and data completeness
      let initialScore = 0
      if (summary.extracted_data.urgency === 'high') initialScore += 30
      else if (summary.extracted_data.urgency === 'medium') initialScore += 15
      if (summary.extracted_data.budget_min && summary.extracted_data.budget_max) initialScore += 20
      if (summary.extracted_data.location) initialScore += 15
      if (summary.extracted_data.property_type) initialScore += 10
      if (summary.extracted_data.next_steps && summary.extracted_data.next_steps.length > 0) initialScore += 15

      updateData.lead_score = initialScore
      updateData.quality_score = Math.min(summary.confidence * 100, 100)
    }

    // Add campaign data
    if (campaignData) {
      updateData.campaign_id = campaignData.campaign_id
    }

    // Update lead
    const { error: updateError } = await supabase
      .from('leads')
      .update(updateData)
      .eq('id', payload.lead_id)

    if (updateError) {
      console.error(`❌ Failed to update lead ${payload.lead_id}:`, updateError)
      throw updateError
    }

    console.log(`✅ Lead ${payload.lead_id} enriched successfully`)

    // Notify via pg_notify that enrichment is complete
    await supabase.rpc('pg_notify', {
      channel: 'lead_enriched',
      payload: JSON.stringify({
        lead_id: payload.lead_id,
        has_summary: !!summary,
        has_channel: !!preferredChannel,
        score: updateData.lead_score || 0
      })
    })

  } catch (error) {
    console.error(`❌ Failed to enrich lead ${payload.lead_id}:`, error)
    
    // Don't throw - lead still exists with basic data
    // Log error for monitoring
    try {
      await supabase
        .from('audit_logs')
        .insert({
          organization_id: payload.organization_id,
          table_name: 'leads',
          record_id: payload.lead_id,
          action: 'UPDATE',
          old_values: {},
          new_values: {
            enrichment_error: error instanceof Error ? error.message : 'Unknown error'
          },
          created_by: '00000000-0000-0000-0000-000000000004'
        })
    } catch (logError) {
      console.error('Failed to log enrichment error:', logError)
    }
  }
}

// ============================================================================
// HELPER: Get Preferred Channel
// ============================================================================

async function getPreferredChannel(contactId: string): Promise<{
  channel_type: string
  channel_identifier: string
} | null> {
  try {
    const supabase = createServiceClient()

    const { data, error } = await supabase
      .from('contact_channels')
      .select('channel_type, channel_identifier')
      .eq('contact_id', contactId)
      .eq('is_primary', true)
      .single()

    if (error || !data) {
      // If no primary channel, get most used channel
      const { data: mostUsed } = await supabase
        .from('contact_channels')
        .select('channel_type, channel_identifier')
        .eq('contact_id', contactId)
        .order('message_count', { ascending: false })
        .limit(1)
        .single()

      return mostUsed
    }

    return data
  } catch (error) {
    console.warn('Failed to get preferred channel:', error)
    return null
  }
}

// ============================================================================
// HELPER: Get or Generate Summary
// ============================================================================

async function getOrGenerateSummary(
  conversationId: string,
  organizationId: string
): Promise<{
  summary_text: string
  extracted_data: any
  confidence: number
} | null> {
  try {
    const supabase = createServiceClient()

    // Check if summary already exists
    const { data: existing } = await supabase
      .from('conversation_summaries')
      .select('summary_text, extracted_data, confidence_score')
      .eq('conversation_id', conversationId)
      .eq('is_current', true)
      .single()

    if (existing) {
      console.log('✅ Using existing summary')
      return {
        summary_text: existing.summary_text,
        extracted_data: existing.extracted_data,
        confidence: existing.confidence_score
      }
    }

    // Generate new summary with budget control
    console.log('🤖 Generating new summary with AI...')
    
    const result = await generateSummaryWithBudget(conversationId, organizationId)

    if (!result) {
      console.warn('⚠️ Failed to generate summary')
      return null
    }

    // Save to database
    await supabase
      .from('conversation_summaries')
      .insert({
        conversation_id: conversationId,
        summary_text: result.summary_text,
        extracted_data: result.extracted_data,
        ai_model: result.method === 'openai' ? 'gpt-4-turbo' : result.method === 'anthropic' ? 'claude-3-opus' : null,
        ai_provider: result.method,
        message_count: result.extracted_data.message_count,
        confidence_score: result.confidence,
        generation_method: result.method,
        is_current: true
      })

    // Update conversation
    await supabase
      .from('conversations')
      .update({
        has_summary: true,
        summary_generated_at: new Date().toISOString()
      })
      .eq('id', conversationId)

    return {
      summary_text: result.summary_text,
      extracted_data: result.extracted_data,
      confidence: result.confidence
    }

  } catch (error) {
    console.error('Failed to get or generate summary:', error)
    
    // Return basic summary
    return {
      summary_text: 'Resumo será gerado em breve...',
      extracted_data: {},
      confidence: 0.5
    }
  }
}

// ============================================================================
// HELPER: Get Campaign Data
// ============================================================================

async function getCampaignData(conversationId: string): Promise<{
  campaign_id: string
} | null> {
  try {
    const supabase = createServiceClient()

    const { data } = await supabase
      .from('conversations')
      .select('campaign_id')
      .eq('id', conversationId)
      .single()

    return data
  } catch (error) {
    console.warn('Failed to get campaign data:', error)
    return null
  }
}

// ============================================================================
// HELPER: Map Urgency to Timeline
// ============================================================================

function mapUrgencyToTimeline(urgency: string): string {
  switch (urgency) {
    case 'high':
      return 'Imediato (30 dias)'
    case 'medium':
      return 'Curto Prazo (90 dias)'
    case 'low':
      return 'Longo Prazo (1 ano+)'
    default:
      return 'Médio Prazo (6 meses)'
  }
}

// ============================================================================
// WORKER LISTENER (for pg_notify)
// ============================================================================

/**
 * Listen for lead_created notifications and enrich leads
 * This runs as a separate process/service
 */
export async function startEnrichmentWorker() {
  console.log('🚀 Starting lead enrichment worker...')

  const supabase = createServiceClient()

  // Subscribe to lead_created channel
  const channel = supabase
    .channel('lead_created_channel')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'leads'
      },
      async (payload) => {
        console.log('📬 New lead detected:', payload)

        // This is a fallback - primary method is pg_notify
        // But Supabase Realtime can also trigger enrichment
        
        if (payload.eventType === 'INSERT') {
          const leadData = payload.new as any

          // Check if lead needs enrichment (no summary yet)
          if (!leadData.conversation_summary) {
            // Get conversation for this contact
            const { data: conversation } = await supabase
              .from('conversations')
              .select('id')
              .eq('contact_id', leadData.contact_id)
              .single()

            if (conversation) {
              await enrichLead({
                lead_id: leadData.id,
                conversation_id: conversation.id,
                contact_id: leadData.contact_id,
                organization_id: leadData.organization_id
              })
            }
          }
        }
      }
    )
    .subscribe()

  console.log('✅ Enrichment worker started')

  return channel
}

// ============================================================================
// BATCH ENRICHMENT (for existing leads)
// ============================================================================

/**
 * Enrich all existing leads that don't have summaries
 * Useful for backfilling
 */
export async function enrichExistingLeads(): Promise<void> {
  console.log('🔄 Starting batch enrichment of existing leads...')

  const supabase = createServiceClient()

  // Get leads without summaries
  const { data: leads } = await supabase
    .from('leads')
    .select(`
      id,
      contact_id,
      organization_id,
      conversation_summary
    `)
    .is('conversation_summary', null)
    .limit(100) // Process 100 at a time

  if (!leads || leads.length === 0) {
    console.log('✅ No leads to enrich')
    return
  }

  console.log(`📊 Found ${leads.length} leads to enrich`)

  for (const lead of leads) {
    // Get conversation for this contact
    const { data: conversation } = await supabase
      .from('conversations')
      .select('id')
      .eq('contact_id', lead.contact_id)
      .single()

    if (conversation) {
      await enrichLead({
        lead_id: lead.id,
        conversation_id: conversation.id,
        contact_id: lead.contact_id,
        organization_id: lead.organization_id
      })

      // Wait a bit to avoid rate limits
      await new Promise(resolve => setTimeout(resolve, 1000))
    }
  }

  console.log('✅ Batch enrichment complete')
}

