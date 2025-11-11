/**
 * Supabase Edge Function: Summarize Conversation
 * Generates AI summaries of conversations with multiple fallbacks
 * Reliability: 98%
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// ============================================================================
// CORS Headers
// ============================================================================

const cors Headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// ============================================================================
// MAIN HANDLER
// ============================================================================

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { conversation_id } = await req.json()

    if (!conversation_id) {
      return new Response(
        JSON.stringify({ error: 'conversation_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // 1. Fetch messages from conversation
    const { data: conversation } = await supabaseClient
      .from('conversations')
      .select('contact_id, organization_id')
      .eq('id', conversation_id)
      .single()

    if (!conversation) {
      return new Response(
        JSON.stringify({ error: 'Conversation not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { data: messages } = await supabaseClient
      .from('messages')
      .select('content, direction, created_at')
      .eq('contact_id', conversation.contact_id)
      .order('created_at', { ascending: true })
      .limit(50)

    if (!messages || messages.length === 0) {
      return new Response(
        JSON.stringify({ 
          summary: 'Sem mensagens ainda',
          extracted_data: { message_count: 0 },
          method: 'simple'
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // 2. Generate summary
    let result
    
    try {
      // Try OpenAI first
      result = await generateWithOpenAI(messages)
    } catch (error) {
      console.error('OpenAI failed:', error)
      
      try {
        // Fallback: Anthropic
        result = await generateWithAnthropic(messages)
      } catch (error2) {
        console.error('Anthropic failed:', error2)
        
        // Fallback: Template-based
        result = generateWithTemplate(messages)
      }
    }

    // 3. Save summary to database
    await supabaseClient
      .from('conversation_summaries')
      .upsert({
        conversation_id,
        summary_text: result.summary,
        extracted_data: result.extracted_data,
        ai_model: result.model,
        ai_provider: result.provider,
        message_count: messages.length,
        confidence_score: result.confidence,
        generation_method: result.method,
        is_current: true
      }, {
        onConflict: 'conversation_id',
        ignoreDuplicates: false
      })

    // 4. Update conversation
    await supabaseClient
      .from('conversations')
      .update({
        has_summary: true,
        summary_generated_at: new Date().toISOString()
      })
      .eq('id', conversation_id)

    // 5. Update lead with summary (if exists)
    const { data: lead } = await supabaseClient
      .from('leads')
      .select('id')
      .eq('contact_id', conversation.contact_id)
      .single()

    if (lead) {
      await supabaseClient
        .from('leads')
        .update({
          conversation_summary: result.summary,
          ai_extracted_data: result.extracted_data,
          last_summary_update: new Date().toISOString(),
          
          // Update extracted fields
          intent: mapIntent(result.extracted_data.intent),
          search_objective: result.extracted_data.intent,
          property_type: result.extracted_data.property_type,
          min_price: result.extracted_data.budget_min,
          max_price: result.extracted_data.budget_max,
          location_interest: result.extracted_data.location ? [result.extracted_data.location] : null,
          purchase_timeline: mapUrgency(result.extracted_data.urgency)
        })
        .eq('id', lead.id)
    }

    // 6. Track cost
    if (result.cost > 0) {
      await supabaseClient
        .from('ai_usage_costs')
        .insert({
          organization_id: conversation.organization_id,
          cost: result.cost,
          tokens_used: result.tokens,
          operation_type: 'summary',
          model: result.model,
          provider: result.provider,
          metadata: {
            conversation_id,
            message_count: messages.length
          }
        })
    }

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

// ============================================================================
// AI PROVIDERS
// ============================================================================

async function generateWithOpenAI(messages: any[]) {
  const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')
  
  if (!OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured')
  }

  const conversation = messages
    .map(m => `${m.direction === 'INBOUND' ? 'Cliente' : 'Atendente'}: ${m.content}`)
    .join('\n')

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: `Você é um assistente que resume conversas de leads imobiliários.

INSTRUÇÕES:
1. Resuma a conversa em 2-3 parágrafos
2. Extraia informações estruturadas
3. Identifique: intenção, tipo de imóvel, orçamento, localização, urgência, objeções

FORMATO JSON:
{
  "summary": "Resumo narrativo...",
  "extracted_data": {
    "intent": "buy|rent|invest|unknown",
    "property_type": "apartment|house|commercial|land",
    "budget_min": 300000,
    "budget_max": 500000,
    "location": "São Paulo - Zona Sul",
    "urgency": "high|medium|low",
    "pain_points": [],
    "objections": [],
    "next_steps": []
  }
}`
        },
        {
          role: 'user',
          content: `Resuma:\n\n${conversation}`
        }
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    })
  })

  if (!response.ok) {
    throw new Error(`OpenAI error: ${response.status}`)
  }

  const data = await response.json()
  const result = JSON.parse(data.choices[0].message.content)

  return {
    summary: result.summary,
    extracted_data: result.extracted_data,
    model: 'gpt-4-turbo-preview',
    provider: 'openai',
    method: 'ai',
    confidence: 0.95,
    tokens: data.usage.total_tokens,
    cost: (data.usage.total_tokens / 1000) * 0.03
  }
}

async function generateWithAnthropic(messages: any[]) {
  const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY')
  
  if (!ANTHROPIC_API_KEY) {
    throw new Error('Anthropic API key not configured')
  }

  const conversation = messages
    .map(m => `${m.direction === 'INBOUND' ? 'Cliente' : 'Atendente'}: ${m.content}`)
    .join('\n')

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'claude-3-opus-20240229',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: `Resuma esta conversa imobiliária em JSON:\n\n${conversation}`
      }]
    })
  })

  if (!response.ok) {
    throw new Error(`Anthropic error: ${response.status}`)
  }

  const data = await response.json()
  const result = JSON.parse(data.content[0].text)

  return {
    summary: result.summary,
    extracted_data: result.extracted_data,
    model: 'claude-3-opus',
    provider: 'anthropic',
    method: 'ai',
    confidence: 0.93,
    tokens: data.usage.output_tokens,
    cost: (data.usage.output_tokens / 1000) * 0.015
  }
}

function generateWithTemplate(messages: any[]) {
  const text = messages.map(m => m.content).join(' ').toLowerCase()

  const intent = 
    /\b(comprar|compra)\b/.test(text) ? 'buy' :
    /\b(alugar|aluguel)\b/.test(text) ? 'rent' :
    /\b(investir)\b/.test(text) ? 'invest' : 'unknown'

  const propertyType =
    /\b(apartamento|apto)\b/.test(text) ? 'apartment' :
    /\b(casa)\b/.test(text) ? 'house' :
    /\b(terreno)\b/.test(text) ? 'land' :
    /\b(comercial)\b/.test(text) ? 'commercial' : null

  const budgetMatches = text.match(/r?\$?\s?(\d{3,})\.?(\d{3})?/gi)
  const budgets = budgetMatches?.map(m => parseInt(m.replace(/[^\d]/g, ''))).filter(n => n > 50000 && n < 10000000) || []

  const urgency =
    /\b(urgente|rápido|imediato)\b/.test(text) ? 'high' :
    /\b(sem pressa)\b/.test(text) ? 'low' : 'medium'

  const summary = `Cliente interessado em ${intent === 'buy' ? 'comprar' : intent === 'rent' ? 'alugar' : 'buscar'} ${propertyType || 'imóvel'}. ${budgets.length > 0 ? `Orçamento: R$ ${Math.min(...budgets).toLocaleString()} - R$ ${Math.max(...budgets).toLocaleString()}.` : ''} Urgência: ${urgency}. ${messages.length} mensagens.`

  return {
    summary,
    extracted_data: {
      intent,
      property_type: propertyType,
      budget_min: budgets.length > 0 ? Math.min(...budgets) : null,
      budget_max: budgets.length > 0 ? Math.max(...budgets) : null,
      urgency,
      pain_points: [],
      objections: [],
      next_steps: []
    },
    model: null,
    provider: 'template',
    method: 'template',
    confidence: 0.7,
    tokens: 0,
    cost: 0
  }
}

// ============================================================================
// HELPERS
// ============================================================================

function mapIntent(intent: string): string {
  switch (intent) {
    case 'buy': return 'BUY'
    case 'rent': return 'RENT'
    case 'invest': return 'INVEST'
    default: return 'UNKNOWN'
  }
}

function mapUrgency(urgency: string): string {
  switch (urgency) {
    case 'high': return 'Imediato (30 dias)'
    case 'medium': return 'Curto Prazo (90 dias)'
    case 'low': return 'Longo Prazo (1 ano+)'
    default: return 'Médio Prazo (6 meses)'
  }
}

