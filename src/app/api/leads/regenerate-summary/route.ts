/**
 * API: /api/leads/regenerate-summary
 * Forçar regeneração de resumo IA para um lead
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Verificar autenticação
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { leadId } = body

    if (!leadId) {
      return NextResponse.json({ error: 'leadId is required' }, { status: 400 })
    }

    // Buscar lead
    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .select('conversation_id, organization_id')
      .eq('id', leadId)
      .single()

    if (leadError || !lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
    }

    if (!lead.conversation_id) {
      return NextResponse.json({ error: 'No conversation linked to this lead' }, { status: 400 })
    }

    // Chamar Edge Function para gerar resumo
    const { data: summaryData, error: summaryError } = await supabase.functions.invoke(
      'summarize-conversation',
      {
        body: { conversation_id: lead.conversation_id }
      }
    )

    if (summaryError) throw summaryError

    // Atualizar lead com novo resumo
    const { error: updateError } = await supabase
      .from('leads')
      .update({
        conversation_summary: summaryData.summary_text,
        conversation_summary_confidence: summaryData.confidence,
        conversation_summary_method: summaryData.method,
        extracted_budget: summaryData.extracted_data?.budget,
        extracted_interest_areas: summaryData.extracted_data?.interest_areas,
        extracted_urgency: summaryData.extracted_data?.urgency,
        extracted_sentiment: summaryData.extracted_data?.sentiment,
        updated_at: new Date().toISOString()
      })
      .eq('id', leadId)

    if (updateError) throw updateError

    return NextResponse.json({
      success: true,
      summary: summaryData
    })

  } catch (error: any) {
    console.error('Error regenerating summary:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

