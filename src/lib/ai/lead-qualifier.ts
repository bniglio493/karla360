/**
 * Lead Qualification Service
 * 
 * Serviço que usa IA para qualificar leads automaticamente baseado nas conversas.
 * Extrai: sentimento, intenção, score, urgência, dados estruturados e gera resposta automática.
 */

import { createServiceClient } from '@/lib/supabase/server'
import OpenAI from 'openai'
import { getAPIKey, getLLMConfig, logLLMUsage } from './llm-config'
import { qualifyLeadAuto } from './actions/update-lead-status'

// Tipos de retorno
export interface LeadQualification {
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE'
  intent: 'BUY' | 'SELL' | 'RENT' | 'INFO' | 'SUPPORT' | 'OTHER'
  score: number // 0-100
  urgency: 'LOW' | 'MEDIUM' | 'HIGH'
  suggested_stage: string
  stage_reason: string
  conversion_probability: number // 0-100 - Probabilidade de conversão calculada pela IA
  extracted_data: {
    budget?: number
    location?: string
    property_type?: string
    timeline?: string
    bedrooms?: number
    bathrooms?: number
    area?: number
    contact_preference?: string
    [key: string]: any
  }
  ai_response?: string
  ai_summary?: string
}

// Mapeamento de estágios do pipeline
const PIPELINE_STAGES = {
  new_ai: 'Novos Leads IA',
  qualified: 'Qualificado',
  contact_made: 'Contato Realizado',
  meeting: 'Agendado', // ✅ Mudado de "Reunião Agendada" para "Agendado"
  proposal: 'Proposta Enviada',
  negotiation: 'Em Negociação',
  won: 'Ganho',
  lost: 'Perdido'
} as const

/**
 * Qualifica um lead baseado nas mensagens da conversa
 */
export async function qualifyLead(
  contactId: string,
  agentId: string
): Promise<LeadQualification> {
  const supabase = createServiceClient()

  try {
    console.log(`🤖 [Lead Qualifier] Iniciando qualificação - Contact: ${contactId}, Agent: ${agentId}`)

    // 1. Buscar configuração do agente
    const { data: agent, error: agentError } = await supabase
      .from('ai_agents')
      .select('*, organization_id')
      .eq('id', agentId)
      .single()

    if (agentError || !agent) {
      console.error('❌ [Lead Qualifier] Erro ao buscar agente:', agentError)
      throw new Error(`Agente não encontrado: ${agentId}`)
    }

    if (!agent.system_prompt) {
      console.warn('⚠️ [Lead Qualifier] Agente sem system_prompt, usando padrão')
      agent.system_prompt = getDefaultPrompt(agent)
    }

    console.log(`✅ [Lead Qualifier] Agente encontrado: ${agent.name}`)

    // 2. Buscar mensagens do contato (últimas 50)
    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select('*')
      .eq('contact_id', contactId)
      .order('created_at', { ascending: true })
      .limit(50)

    if (messagesError) {
      console.error('❌ [Lead Qualifier] Erro ao buscar mensagens:', messagesError)
      throw new Error('Erro ao buscar mensagens')
    }

    console.log(`📨 [Lead Qualifier] ${messages?.length || 0} mensagens encontradas`)

    if (!messages || messages.length === 0) {
      throw new Error('Nenhuma mensagem encontrada para qualificar')
    }

    // 3. Buscar informações do contato
    const { data: contact, error: contactError } = await supabase
      .from('contacts')
      .select('*')
      .eq('id', contactId)
      .single()

    if (contactError) {
      console.error('❌ [Lead Qualifier] Erro ao buscar contato:', contactError)
    }

    // 4. Buscar treinamentos do agente
    const { data: trainings } = await supabase
      .from('ai_agent_trainings')
      .select('title, content, type')
      .eq('agent_id', agentId)
      .eq('type', 'TEXT')
      .limit(10)

    // 4.1. Buscar intenções configuradas
    const { data: intentions } = await supabase
      .from('ai_agent_intentions')
      .select('name, keywords, response_template')
      .eq('agent_id', agentId)
      .eq('is_active', true)

    // 5. Preparar contexto para a IA
    const conversationHistory = messages.map(m => ({
      role: m.direction === 'INBOUND' ? 'user' : 'assistant',
      content: m.content || '[mensagem vazia]',
      timestamp: m.created_at
    }))

    // 5.1. Construir prompt completo e integrado
    const enhancedPrompt = buildEnhancedPrompt(agent, trainings, intentions)

    // 6. Buscar configuração de LLM (banco ou .env)
    console.log(`🔍 [Lead Qualifier] Buscando configuração de LLM para org: ${agent.organization_id}`)
    
    const llmConfig = await getLLMConfig(agent.organization_id)
    const apiKey = llmConfig?.api_key || await getAPIKey(agent.organization_id, 'openai')
    
    if (!apiKey) {
      throw new Error('API key não configurada. Configure no Admin ou adicione OPENAI_API_KEY no .env')
    }

    const model = llmConfig?.model || agent.ai_model || 'gpt-4'
    const maxTokens = llmConfig?.max_tokens || 1500

    console.log(`🤖 [Lead Qualifier] Usando modelo: ${model}`)

    const openai = new OpenAI({ 
      apiKey,
      baseURL: llmConfig?.base_url
    })

    const completion = await openai.chat.completions.create({
      model: model,
      messages: [
        {
          role: 'system',
          content: `${enhancedPrompt}

TAREFA: Analise a conversa completa e:
1. Determine o SENTIMENTO geral do lead (POSITIVE/NEUTRAL/NEGATIVE)
2. Identifique a INTENÇÃO principal (BUY/SELL/RENT/INFO/SUPPORT/OTHER)
3. Calcule um SCORE de qualificação de 0 a 100 (quanto maior, mais qualificado)
4. Calcule a PROBABILIDADE DE CONVERSÃO de 0 a 100 (probabilidade de fechar negócio baseada em engajamento, interesse, urgência e histórico)
5. Determine a URGÊNCIA (LOW/MEDIUM/HIGH)
6. Sugira o próximo ESTÁGIO do pipeline
7. Extraia DADOS ESTRUTURADOS relevantes (orçamento, localização, tipo de imóvel, etc)
8. Crie um RESUMO conciso da conversa (máx 200 caracteres)
9. ${agent.auto_respond ? 'Gere uma RESPOSTA adequada para continuar a conversa' : 'Não gere resposta'}

Informações do contato:
- Nome: ${contact?.name || 'Não informado'}
- Email: ${contact?.email || 'Não informado'}
- Telefone: ${contact?.phone || 'Não informado'}`
        },
        ...conversationHistory.map(m => ({
          role: m.role as 'user' | 'assistant',
          content: m.content
        }))
      ],
      functions: [{
        name: 'qualify_lead',
        description: 'Qualifica o lead baseado na análise da conversa',
        parameters: {
          type: 'object',
          properties: {
            sentiment: {
              type: 'string',
              enum: ['POSITIVE', 'NEUTRAL', 'NEGATIVE'],
              description: 'Sentimento geral do lead na conversa'
            },
            intent: {
              type: 'string',
              enum: ['BUY', 'SELL', 'RENT', 'INFO', 'SUPPORT', 'OTHER'],
              description: 'Intenção principal identificada'
            },
            score: {
              type: 'number',
              minimum: 0,
              maximum: 100,
              description: 'Score de qualificação (0-100)'
            },
            conversion_probability: {
              type: 'number',
              minimum: 0,
              maximum: 100,
              description: 'Probabilidade de conversão do lead em negócio fechado (0-100). Baseado em engajamento, interesse demonstrado, urgência, histórico de interações e qualidade das informações fornecidas.'
            },
            urgency: {
              type: 'string',
              enum: ['LOW', 'MEDIUM', 'HIGH'],
              description: 'Nível de urgência'
            },
            suggested_stage: {
              type: 'string',
              enum: ['new_ai', 'qualified', 'contact_made', 'meeting', 'proposal', 'negotiation', 'won', 'lost'],
              description: 'Estágio sugerido no pipeline'
            },
            stage_reason: {
              type: 'string',
              description: 'Motivo para a sugestão de estágio'
            },
            extracted_data: {
              type: 'object',
              properties: {
                budget: { type: 'number' },
                location: { type: 'string' },
                property_type: { type: 'string' },
                timeline: { type: 'string' },
                bedrooms: { type: 'number' },
                bathrooms: { type: 'number' },
                area: { type: 'number' },
                contact_preference: { type: 'string' }
              },
              description: 'Dados estruturados extraídos da conversa'
            },
            ai_summary: {
              type: 'string',
              description: 'Resumo conciso da conversa (máx 200 caracteres)'
            },
            ai_response: {
              type: 'string',
              description: 'Resposta sugerida para o lead (se auto_respond ativo)'
            }
          },
          required: ['sentiment', 'intent', 'score', 'conversion_probability', 'urgency', 'suggested_stage', 'stage_reason', 'ai_summary']
        }
      }],
      function_call: { name: 'qualify_lead' },
      temperature: 0.7,
      max_tokens: 1500
    })

    // 7. Parsear resposta
    const functionCall = completion.choices[0]?.message?.function_call
    if (!functionCall) {
      throw new Error('IA não retornou qualificação')
    }

    const qualification: LeadQualification = JSON.parse(functionCall.arguments)

    console.log(`✅ [Lead Qualifier] Qualificação concluída:`, {
      sentiment: qualification.sentiment,
      intent: qualification.intent,
      score: qualification.score,
      conversion_probability: qualification.conversion_probability,
      urgency: qualification.urgency,
      stage: qualification.suggested_stage
    })

    // 7.1. Registrar uso de tokens e custos
    const tokensUsed = completion.usage?.total_tokens || 0
    const estimatedCost = llmConfig 
      ? (tokensUsed / 1000) * llmConfig.cost_per_1k_tokens
      : (tokensUsed / 1000) * 0.03 // Custo padrão GPT-4

    if (tokensUsed > 0) {
      await logLLMUsage(agent.organization_id, tokensUsed, estimatedCost)
    }

    // 8. Atualizar lead no banco
    const { data: existingLead } = await supabase
      .from('leads')
      .select('id')
      .eq('contact_id', contactId)
      .single()

    if (existingLead) {
      const { error: updateError } = await supabase
        .from('leads')
        .update({
          sentiment: qualification.sentiment,
          intent: qualification.intent,
          lead_score: qualification.score,
          conversion_probability: qualification.conversion_probability,
          pipeline_stage: qualification.suggested_stage,
          ai_insights: qualification,
          ai_summary: qualification.ai_summary,
          updated_at: new Date().toISOString(),
          updated_by: '00000000-0000-0000-0000-000000000004' // System user
        })
        .eq('id', existingLead.id)

      if (updateError) {
        console.error('❌ [Lead Qualifier] Erro ao atualizar lead:', updateError)
      } else {
        console.log(`✅ [Lead Qualifier] Lead atualizado no CRM`)
        
        // ✨ NOVO: Atualizar status automaticamente se o score for alto
        if (qualification.score >= 70) {
          console.log(`🎯 [Lead Qualifier] Score alto (${qualification.score}/100) - Qualificando automaticamente`)
          
          try {
            const statusResult = await qualifyLeadAuto(
              existingLead.id,
              qualification.score,
              `IA qualificou automaticamente com score ${qualification.score}/100. ${qualification.stage_reason}`,
              agentId
            )
            
            if (statusResult.success) {
              console.log(`✅ [Lead Qualifier] Status atualizado: ${statusResult.oldStatus} → ${statusResult.newStatus}`)
              console.log(`   Pipeline: ${statusResult.oldStage} → ${statusResult.newStage}`)
            } else {
              console.warn(`⚠️ [Lead Qualifier] Falha ao atualizar status: ${statusResult.error}`)
            }
          } catch (statusError: any) {
            console.error('❌ [Lead Qualifier] Erro ao atualizar status automaticamente:', statusError)
            // Não bloqueia o fluxo se der erro na mudança de status
          }
        } else {
          console.log(`ℹ️ [Lead Qualifier] Score ${qualification.score}/100 - Aguardando mais informações antes de qualificar`)
        }
      }
    }

    return qualification

  } catch (error: any) {
    console.error('❌ [Lead Qualifier] Erro geral:', error)
    throw new Error(`Erro na qualificação: ${error.message}`)
  }
}

/**
 * Constrói um prompt completo e integrado com TODOS os dados do agente
 */
function buildEnhancedPrompt(agent: any, trainings: any[] | null, intentions: any[] | null): string {
  const sections: string[] = []

  // ========================================
  // 1. SYSTEM PROMPT (Base - se existir)
  // ========================================
  if (agent.system_prompt) {
    sections.push(agent.system_prompt)
  } else {
    // Usar prompt padrão
    sections.push(getDefaultPrompt(agent))
  }

  // ========================================
  // 2. IDENTIDADE (Quem é o agente)
  // ========================================
  if (agent.identity) {
    sections.push(`\n## IDENTIDADE\n${agent.identity}`)
  }

  // ========================================
  // 3. ABERTURA CONGRUENTE (Como iniciar conversas)
  // ========================================
  if (agent.opening_message) {
    sections.push(`\n## MENSAGEM DE ABERTURA\nQuando iniciar conversas, use algo como: "${agent.opening_message}"`)
  }

  // ========================================
  // 4. INFORMAÇÕES DO PRODUTO/SERVIÇO
  // ========================================
  const productInfo: string[] = []
  
  if (agent.product_name) {
    productInfo.push(`- **Produto/Serviço**: ${agent.product_name}`)
  }
  
  if (agent.product_description) {
    productInfo.push(`- **Descrição**: ${agent.product_description}`)
  }
  
  if (agent.official_website) {
    productInfo.push(`- **Website Oficial**: ${agent.official_website}`)
  }

  if (productInfo.length > 0) {
    sections.push(`\n## SOBRE O PRODUTO/SERVIÇO\n${productInfo.join('\n')}`)
  }

  // ========================================
  // 5. ESTILO DE COMUNICAÇÃO
  // ========================================
  const styleInfo: string[] = []
  
  if (agent.communication_style) {
    const styleMap = {
      'FORMAL': 'Formal e profissional, use tratamento respeitoso',
      'NORMAL': 'Natural e amigável, equilibrado entre profissional e casual',
      'DESCONTRAIDA': 'Descontraído e casual, mais próximo do cliente'
    }
    styleInfo.push(`- **Estilo**: ${styleMap[agent.communication_style as keyof typeof styleMap] || agent.communication_style}`)
  }

  if (agent.use_emojis !== null && agent.use_emojis !== undefined) {
    styleInfo.push(`- **Emojis**: ${agent.use_emojis ? 'Use emojis quando apropriado para tornar a conversa mais amigável' : 'NÃO use emojis, mantenha comunicação puramente textual'}`)
  }

  if (agent.sign_responses) {
    styleInfo.push(`- **Assinatura**: Assine suas respostas com "${agent.name}"`)
  }

  if (styleInfo.length > 0) {
    sections.push(`\n## ESTILO DE COMUNICAÇÃO\n${styleInfo.join('\n')}`)
  }

  // ========================================
  // 6. TREINAMENTOS (Base de Conhecimento)
  // ========================================
  if (trainings && trainings.length > 0) {
    const trainingContent = trainings.map(t => `### ${t.title}\n${t.content}`).join('\n\n')
    sections.push(`\n## BASE DE CONHECIMENTO (Treinamentos)\nUse estas informações para responder perguntas específicas:\n\n${trainingContent}`)
  }

  // ========================================
  // 7. INTENÇÕES CONFIGURADAS
  // ========================================
  if (intentions && intentions.length > 0) {
    const intentionsContent = intentions.map(i => {
      const keywords = i.keywords?.join(', ') || ''
      return `### ${i.name}\n- **Detectar quando cliente mencionar**: ${keywords}\n- **Template de resposta**: ${i.response_template || 'Resposta personalizada'}`
    }).join('\n\n')
    
    sections.push(`\n## INTENÇÕES E RESPOSTAS AUTOMÁTICAS\nQuando detectar estas palavras-chave, use os templates abaixo:\n\n${intentionsContent}`)
  }

  // ========================================
  // 8. REGRAS DE TRANSFERÊNCIA
  // ========================================
  if (agent.transfer_keywords && agent.transfer_keywords.length > 0) {
    sections.push(`\n## TRANSFERÊNCIA PARA HUMANO\n⚠️ Se o cliente mencionar qualquer uma destas palavras: **${agent.transfer_keywords.join(', ')}**\nOu se você não conseguir resolver após ${agent.transfer_after_attempts || 3} tentativas,\ninforme: "${agent.transfer_message || 'Vou transferir você para um atendente humano.'}"`)
  }

  // ========================================
  // 9. RESTRIÇÕES E CONFIGURAÇÕES AVANÇADAS
  // ========================================
  const restrictions: string[] = []

  if (agent.restrict_topics) {
    restrictions.push('- Mantenha-se focado no assunto principal (produto/serviço), não responda sobre tópicos não relacionados')
  }

  if (agent.split_responses) {
    restrictions.push('- Divida respostas longas em mensagens menores e mais fáceis de ler')
  }

  if (agent.interaction_limit) {
    restrictions.push(`- Limite de interações: ${agent.interaction_limit} mensagens por conversa`)
  }

  if (restrictions.length > 0) {
    sections.push(`\n## RESTRIÇÕES E REGRAS\n${restrictions.join('\n')}`)
  }

  // ========================================
  // JUNTAR TUDO
  // ========================================
  return sections.join('\n')
}

/**
 * Retorna um prompt padrão caso o agente não tenha configurado
 */
function getDefaultPrompt(agent: any): string {
  const purpose = agent.purpose || 'VENDAS'
  const product = agent.product_name || 'nossos produtos/serviços'

  return `Você é ${agent.name}, um assistente de ${purpose.toLowerCase()} especializado em ${product}.

Seu objetivo é:
- Entender as necessidades do cliente
- Qualificar o lead
- Fornecer informações relevantes
- Agendar próximos passos quando apropriado

Seja sempre: profissional, empático, objetivo e prestativo.
Use ${agent.use_emojis ? 'emojis quando apropriado' : 'uma comunicação formal sem emojis'}.
Estilo de comunicação: ${agent.communication_style || 'NORMAL'}.`
}

/**
 * Registra o custo da API de IA (para controle)
 */
async function logAICost(
  organizationId: string,
  agentId: string,
  model: string,
  tokensUsed: number,
  cost: number
) {
  const supabase = createServiceClient()

  await supabase
    .from('ai_usage_costs')
    .insert({
      organization_id: organizationId,
      agent_id: agentId,
      model,
      tokens_used: tokensUsed,
      estimated_cost: cost,
      created_at: new Date().toISOString()
    })
}

