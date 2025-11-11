/**
 * Execute AI Agent Intention
 * 
 * Detecta e executa ações baseadas nas intenções configuradas no agente.
 * Por exemplo: agendar reunião quando cliente aceita o agendamento.
 */

import OpenAI from 'openai'
import { getAPIKey } from '../llm-config'

export interface IntentionMatch {
  matched: boolean
  intentionId?: string
  intentionName?: string
  confidence: number
  extractedData?: {
    date?: string // "2025-10-23"
    time?: string // "14:00"
    duration?: number
    [key: string]: any
  }
}

/**
 * Detecta se uma mensagem corresponde a alguma intenção configurada
 */
export async function detectIntention(
  message: string,
  agentIntentions: any[]
): Promise<IntentionMatch> {
  
  if (!agentIntentions || agentIntentions.length === 0) {
    return { matched: false, confidence: 0 }
  }

  console.log(`🎯 [Detect Intention] Analisando mensagem para ${agentIntentions.length} intenções`)

  // Preparar descrição das intenções para a IA
  const intentionsDescription = agentIntentions
    .filter(i => i.is_active)
    .map(i => `
Intenção: ${i.name}
ID: ${i.id}
Descrição: ${i.description}
Palavras-chave: ${i.trigger_keywords?.join(', ') || 'nenhuma'}
Quando usar: ${i.when_to_use || 'não especificado'}
    `.trim())
    .join('\n\n---\n\n')

  if (!intentionsDescription) {
    return { matched: false, confidence: 0 }
  }

  // Usar IA para detectar intenção
  const apiKey = await getAPIKey()
  if (!apiKey) {
    console.warn('⚠️ [Detect Intention] Sem API key disponível')
    return { matched: false, confidence: 0 }
  }

  const openai = new OpenAI({ apiKey })

  const prompt = `Você é um detector de intenções. Analise a mensagem do cliente e determine se ela corresponde a alguma das intenções configuradas.

INTENÇÕES DISPONÍVEIS:
${intentionsDescription}

MENSAGEM DO CLIENTE:
"${message}"

INSTRUÇÕES:
1. Determine se a mensagem corresponde a alguma intenção (matched: true/false)
2. Se sim, retorne o ID da intenção mais relevante
3. Calcule a confiança (0-100)
4. Extraia dados relevantes (ex: data, hora para agendamentos)

RESPONDA EM JSON:
{
  "matched": boolean,
  "intentionId": "uuid" ou null,
  "intentionName": "nome" ou null,
  "confidence": 0-100,
  "extractedData": {
    "date": "YYYY-MM-DD" ou null,
    "time": "HH:MM" ou null,
    "duration": número ou null
  }
}`

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'Você é um assistente especializado em detectar intenções e extrair dados estruturados de conversas.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    })

    const result = JSON.parse(response.choices[0].message.content || '{}')
    
    console.log(`🎯 [Detect Intention] Resultado:`, result)

    return {
      matched: result.matched || false,
      intentionId: result.intentionId,
      intentionName: result.intentionName,
      confidence: result.confidence || 0,
      extractedData: result.extractedData || {}
    }

  } catch (error: any) {
    console.error('❌ [Detect Intention] Erro ao detectar intenção:', error)
    return { matched: false, confidence: 0 }
  }
}

/**
 * Executa uma ação de intenção
 */
export async function executeIntentionAction(
  agentId: string,
  intentionId: string,
  contactId: string,
  leadId: string | null,
  extractedData: any
): Promise<{ success: boolean; message: string; data?: any }> {
  
  console.log(`⚡ [Execute Intention] Executando intenção ${intentionId}`)
  console.log(`   Agente: ${agentId}`)
  console.log(`   Contato: ${contactId}`)
  console.log(`   Dados: ${JSON.stringify(extractedData)}`)

  try {
    // Buscar configuração da intenção
    const { createServiceClient } = await import('@/lib/supabase/server')
    const supabase = createServiceClient()

    const { data: intention, error: intentionError } = await supabase
      .from('ai_agent_intentions')
      .select('*')
      .eq('id', intentionId)
      .single()

    if (intentionError || !intention) {
      console.error('❌ [Execute Intention] Intenção não encontrada:', intentionError)
      return {
        success: false,
        message: 'Intention not found'
      }
    }

    const actionConfig = intention.action_config || {}
    const actionType = actionConfig.action_type

    console.log(`📋 [Execute Intention] Tipo de ação: ${actionType}`)

    // Executar ação baseada no tipo
    switch (actionType) {
      case 'schedule_meeting':
        return await executeScheduleMeeting(agentId, contactId, leadId, extractedData, actionConfig)

      case 'send_email':
        return await executeSendEmail(contactId, extractedData, actionConfig)

      case 'create_task':
        return await executeCreateTask(contactId, leadId, extractedData, actionConfig)

      case 'update_lead_field':
        return await executeUpdateLeadField(leadId, extractedData, actionConfig)

      default:
        console.warn(`⚠️ [Execute Intention] Tipo de ação não suportado: ${actionType}`)
        return {
          success: false,
          message: `Action type '${actionType}' not supported yet`
        }
    }

  } catch (error: any) {
    console.error('❌ [Execute Intention] Erro ao executar ação:', error)
    return {
      success: false,
      message: error.message
    }
  }
}

/**
 * Executa agendamento de reunião
 */
async function executeScheduleMeeting(
  agentId: string,
  contactId: string,
  leadId: string | null,
  extractedData: any,
  actionConfig: any
): Promise<{ success: boolean; message: string; data?: any }> {
  
  console.log(`📅 [Execute] Agendando reunião...`)

  const { date, time, duration } = extractedData

  if (!date || !time) {
    return {
      success: false,
      message: 'Data e hora não foram extraídas da mensagem. Preciso que você informe dia e horário específicos.'
    }
  }

  try {
    // Chamar API de agendamento
    const response = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/ai-agents/${agentId}/schedule-meeting`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contactId,
        leadId,
        date,
        time,
        duration: duration || actionConfig.default_duration || 60,
        title: actionConfig.default_title,
        createMeetLink: actionConfig.create_meet_link !== false
      })
    })

    const result = await response.json()

    if (!response.ok) {
      console.error('❌ [Execute] Erro ao agendar:', result)
      return {
        success: false,
        message: result.error || 'Erro ao agendar reunião'
      }
    }

    console.log(`✅ [Execute] Reunião agendada com sucesso`)

    return {
      success: true,
      message: `Reunião agendada para ${date} às ${time}! Você receberá uma confirmação por email.`,
      data: result.event
    }

  } catch (error: any) {
    console.error('❌ [Execute] Erro ao chamar API de agendamento:', error)
    return {
      success: false,
      message: 'Erro ao processar agendamento. Tente novamente.'
    }
  }
}

/**
 * Executa envio de email (placeholder)
 */
async function executeSendEmail(
  contactId: string,
  extractedData: any,
  actionConfig: any
): Promise<{ success: boolean; message: string }> {
  console.log(`📧 [Execute] Enviando email... (não implementado)`)
  return {
    success: false,
    message: 'Email sending not implemented yet'
  }
}

/**
 * Executa criação de tarefa (placeholder)
 */
async function executeCreateTask(
  contactId: string,
  leadId: string | null,
  extractedData: any,
  actionConfig: any
): Promise<{ success: boolean; message: string }> {
  console.log(`✅ [Execute] Criando tarefa... (não implementado)`)
  return {
    success: false,
    message: 'Task creation not implemented yet'
  }
}

/**
 * Executa atualização de campo do lead (placeholder)
 */
async function executeUpdateLeadField(
  leadId: string | null,
  extractedData: any,
  actionConfig: any
): Promise<{ success: boolean; message: string }> {
  console.log(`📝 [Execute] Atualizando campo do lead... (não implementado)`)
  return {
    success: false,
    message: 'Lead field update not implemented yet'
  }
}

