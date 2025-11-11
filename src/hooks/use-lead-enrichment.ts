/**
 * Hook: useLeadEnrichment
 * Enriquecimento de leads com resumos IA e canais preferenciais
 */

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

// ============================================================================
// TYPES
// ============================================================================

export interface EnrichedLead {
  id: string
  full_name: string | null
  phone_whatsapp: string | null
  email: string | null
  pipeline_stage: string
  source: string
  
  // Enriquecimento
  preferred_contact_channel: string | null
  conversation_summary: string | null
  conversation_summary_confidence: number | null
  conversation_summary_method: string | null
  
  // Dados extraídos pela IA
  extracted_budget: number | null
  extracted_interest_areas: string[] | null
  extracted_urgency: string | null
  extracted_sentiment: string | null
  
  // Campanhas
  campaign_id: string | null
  campaign_name: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  
  // Datas
  created_at: string
  last_interaction: string | null
}

export interface LeadEnrichmentStatus {
  total_leads: number
  enriched_leads: number
  missing_summary: number
  missing_channel: number
  enrichment_percentage: number
  average_confidence: number
}

// ============================================================================
// HOOK
// ============================================================================

export function useLeadEnrichment(organizationId?: string, filters?: {
  stage?: string
  hasNoSummary?: boolean
  hasNoChannel?: boolean
}) {
  const [leads, setLeads] = useState<EnrichedLead[]>([])
  const [status, setStatus] = useState<LeadEnrichmentStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchEnrichedLeads()
  }, [organizationId, filters])

  const fetchEnrichedLeads = async () => {
    try {
      setLoading(true)
      setError(null)

      const supabase = createClient()

      // Buscar leads com joins para campanhas
      let query = supabase
        .from('leads')
        .select(`
          *,
          campaigns:campaign_id (
            id,
            name
          )
        `)
        .order('created_at', { ascending: false })

      if (organizationId) {
        query = query.eq('organization_id', organizationId)
      }

      if (filters?.stage) {
        query = query.eq('pipeline_stage', filters.stage)
      }

      if (filters?.hasNoSummary) {
        query = query.is('conversation_summary', null)
      }

      if (filters?.hasNoChannel) {
        query = query.is('preferred_contact_channel', null)
      }

      const { data: leadsData, error: leadsError } = await query

      if (leadsError) throw leadsError

      // Transformar dados
      const enrichedLeads: EnrichedLead[] = (leadsData || []).map((lead: any) => ({
        id: lead.id,
        full_name: lead.full_name,
        phone_whatsapp: lead.phone_whatsapp,
        email: lead.email,
        pipeline_stage: lead.pipeline_stage || 'new_ai',
        source: lead.source || 'unknown',
        preferred_contact_channel: lead.preferred_contact_channel,
        conversation_summary: lead.conversation_summary,
        conversation_summary_confidence: lead.conversation_summary_confidence,
        conversation_summary_method: lead.conversation_summary_method,
        extracted_budget: lead.extracted_budget,
        extracted_interest_areas: lead.extracted_interest_areas || [],
        extracted_urgency: lead.extracted_urgency,
        extracted_sentiment: lead.extracted_sentiment,
        campaign_id: lead.campaign_id,
        campaign_name: lead.campaigns?.name || null,
        utm_source: lead.utm_source,
        utm_medium: lead.utm_medium,
        utm_campaign: lead.utm_campaign,
        created_at: lead.created_at,
        last_interaction: lead.last_interaction
      }))

      setLeads(enrichedLeads)

      // Calcular status
      const totalLeads = enrichedLeads.length
      const enrichedCount = enrichedLeads.filter(l => 
        l.conversation_summary && l.preferred_contact_channel
      ).length
      const missingSummary = enrichedLeads.filter(l => !l.conversation_summary).length
      const missingChannel = enrichedLeads.filter(l => !l.preferred_contact_channel).length
      
      const avgConfidence = enrichedLeads
        .filter(l => l.conversation_summary_confidence !== null)
        .reduce((sum, l) => sum + (l.conversation_summary_confidence || 0), 0) / 
        (enrichedLeads.filter(l => l.conversation_summary_confidence !== null).length || 1)

      setStatus({
        total_leads: totalLeads,
        enriched_leads: enrichedCount,
        missing_summary: missingSummary,
        missing_channel: missingChannel,
        enrichment_percentage: totalLeads > 0 ? (enrichedCount / totalLeads) * 100 : 0,
        average_confidence: Math.round(avgConfidence * 100) / 100
      })

    } catch (err: any) {
      console.error('Error fetching enriched leads:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  /**
   * Forçar regeneração de resumo para um lead
   */
  const regenerateSummary = async (leadId: string) => {
    try {
      const response = await fetch('/api/leads/regenerate-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId })
      })

      if (!response.ok) throw new Error('Failed to regenerate summary')

      await fetchEnrichedLeads()
      return { success: true }
    } catch (err: any) {
      console.error('Error regenerating summary:', err)
      return { success: false, error: err.message }
    }
  }

  /**
   * Atualizar canal preferencial manualmente
   */
  const updatePreferredChannel = async (leadId: string, channel: string) => {
    try {
      const supabase = createClient()

      const { error } = await supabase
        .from('leads')
        .update({ preferred_contact_channel: channel })
        .eq('id', leadId)

      if (error) throw error

      await fetchEnrichedLeads()
      return { success: true }
    } catch (err: any) {
      console.error('Error updating channel:', err)
      return { success: false, error: err.message }
    }
  }

  const refreshLeads = () => {
    fetchEnrichedLeads()
  }

  return {
    leads,
    status,
    loading,
    error,
    regenerateSummary,
    updatePreferredChannel,
    refreshLeads
  }
}

