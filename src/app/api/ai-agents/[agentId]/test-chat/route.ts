import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { getLLMConfig } from '@/lib/ai/llm-config'
import OpenAI from 'openai'
import Anthropic from '@anthropic-ai/sdk'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { detectIntention, executeIntentionAction } from '@/lib/ai/actions/execute-intention'

interface Message {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export async function POST(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  try {
    const { message, conversationHistory = [], contactId, leadId } = await request.json()

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    const supabase = createServiceClient()

    // 1. Buscar informações do agente
    const { data: agent, error: agentError } = await supabase
      .from('ai_agents')
      .select('*')
      .eq('id', params.agentId)
      .eq('is_active', true)
      .single()

    if (agentError || !agent) {
      return NextResponse.json(
        { error: 'Agent not found or inactive' },
        { status: 404 }
      )
    }

    // 2. Buscar configuração de LLM
    const llmConfig = await getLLMConfig(agent.organization_id)
    
    if (!llmConfig) {
      return NextResponse.json(
        { error: 'No LLM configuration found. Please configure an LLM provider first.' },
        { status: 500 }
      )
    }

    // 3. Buscar TODOS os dados do agente (treinamentos, intenções, etc)
    const { data: trainings } = await supabase
      .from('ai_agent_trainings')
      .select('*')
      .eq('agent_id', params.agentId)

    const { data: intentions } = await supabase
      .from('ai_agent_intentions')
      .select('*')
      .eq('agent_id', params.agentId)
      .eq('is_active', true)

    const { data: integrations } = await supabase
      .from('ai_agent_integrations')
      .select('*')
      .eq('agent_id', params.agentId)
      .eq('is_active', true)

    const { data: channels } = await supabase
      .from('ai_agent_channels')
      .select('*')
      .eq('agent_id', params.agentId)
      .eq('is_active', true)

    // 4. Construir o prompt do sistema com TODOS os dados integrados
    const systemPrompt = buildSystemPrompt(agent, trainings || [], intentions || [], integrations || [], channels || [])

    // 5. Preparar histórico de mensagens
    const messages: Message[] = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory,
      { role: 'user', content: message }
    ]

    // 6. Chamar o LLM apropriado
    let response: string

    switch (llmConfig.provider_type) {
      case 'openai':
        response = await callOpenAI(llmConfig, messages)
        break
      case 'anthropic':
        response = await callAnthropic(llmConfig, messages)
        break
      case 'google':
        response = await callGoogle(llmConfig, messages)
        break
      default:
        return NextResponse.json(
          { error: 'Unsupported LLM provider' },
          { status: 500 }
        )
    }

    // 7. Aplicar formatação e configurações do agente
    const formattedResponse = formatResponse(response, agent)

    // 8. ✨ NOVO: Detectar e executar intenções na mensagem do usuário
    let intentionResult = null
    if (intentions && intentions.length > 0 && contactId) {
      console.log(`🎯 [Test Chat] Detectando intenções...`)
      
      const intentionMatch = await detectIntention(message, intentions)
      
      if (intentionMatch.matched && intentionMatch.confidence >= 70) {
        console.log(`✅ [Test Chat] Intenção detectada: ${intentionMatch.intentionName} (${intentionMatch.confidence}%)`)
        
        // Executar ação da intenção
        intentionResult = await executeIntentionAction(
          params.agentId,
          intentionMatch.intentionId!,
          contactId,
          leadId || null,
          intentionMatch.extractedData || {}
        )
        
        if (intentionResult.success) {
          console.log(`🎉 [Test Chat] Intenção executada com sucesso`)
        } else {
          console.warn(`⚠️ [Test Chat] Falha ao executar intenção: ${intentionResult.message}`)
        }
      }
    }

    return NextResponse.json({
      response: formattedResponse,
      agentName: agent.name,
      intentionExecuted: intentionResult?.success || false,
      intentionMessage: intentionResult?.message,
      intentionData: intentionResult?.data
    })

  } catch (error: any) {
    console.error('Error in test chat:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

function buildSystemPrompt(
  agent: any, 
  trainings: any[], 
  intentions: any[], 
  integrations: any[], 
  channels: any[]
): string {
  let prompt = `Você é ${agent.name}${agent.role ? `, ${agent.role}` : ''}.

`

  // IDENTIDADE (se definida)
  if (agent.identity) {
    prompt += `IDENTIDADE:
${agent.identity}

`
  }

  // PROPÓSITO
  prompt += `PROPÓSITO:
`
  if (agent.purpose === 'VENDAS') {
    prompt += `Você está focado em vendas e conversão de leads.\n`
  } else if (agent.purpose === 'SUPORTE') {
    prompt += `Você está especializado em atendimento ao cliente e suporte.\n`
  } else if (agent.purpose === 'USO_PESSOAL') {
    prompt += `Você é um assistente pessoal e privado.\n`
  }
  prompt += `\n`

  // PRODUTO/SERVIÇO
  if (agent.product_name) {
    prompt += `PRODUTO/SERVIÇO:
Nome: ${agent.product_name}
`
    if (agent.product_description) {
      prompt += `Descrição: ${agent.product_description}\n`
    }
    if (agent.official_website) {
      prompt += `Site oficial: ${agent.official_website}\n`
    }
    prompt += `\n`
  }

  // ESTILO DE COMUNICAÇÃO
  prompt += `ESTILO DE COMUNICAÇÃO:
`
  if (agent.communication_style === 'NORMAL') {
    prompt += `Mantenha um tom profissional e amigável.\n`
  } else if (agent.communication_style === 'CASUAL' || agent.communication_style === 'DESCONTRAIDA') {
    prompt += `Use um tom casual e descontraído.\n`
  } else if (agent.communication_style === 'FORMAL') {
    prompt += `Mantenha um tom formal e profissional.\n`
  } else if (agent.communication_style === 'VENDEDOR') {
    prompt += `Seja persuasivo e focado em vendas.\n`
  }
  prompt += `\n`

  // TREINAMENTOS (BASE DE CONHECIMENTO)
  if (trainings && trainings.length > 0) {
    prompt += `BASE DE CONHECIMENTO:\n`
    prompt += `Você tem acesso aos seguintes materiais de treinamento:\n\n`
    
    trainings.forEach((training, index) => {
      prompt += `${index + 1}. ${training.title} (${training.type})\n`
      
      if (training.type === 'TEXT' && training.content) {
        prompt += `   Conteúdo: ${training.content.substring(0, 500)}${training.content.length > 500 ? '...' : ''}\n`
      } else if (training.type === 'WEBSITE' && training.url) {
        prompt += `   Website: ${training.url}\n`
      } else if (training.type === 'VIDEO' && training.url) {
        prompt += `   Vídeo: ${training.url}\n`
      } else if (training.type === 'DOCUMENT' && training.file_url) {
        prompt += `   Documento: ${training.file_url}\n`
      }
      prompt += `\n`
    })
  }

  // INTENÇÕES (AÇÕES AUTOMATIZADAS)
  if (intentions && intentions.length > 0) {
    prompt += `INTENÇÕES/AÇÕES DISPONÍVEIS:\n`
    prompt += `Você pode executar automaticamente as seguintes ações:\n\n`
    
    intentions.forEach((intention, index) => {
      prompt += `${index + 1}. ${intention.name}\n`
      if (intention.description) {
        prompt += `   Descrição: ${intention.description}\n`
      }
      if (intention.trigger_keywords && intention.trigger_keywords.length > 0) {
        prompt += `   Palavras-chave: ${intention.trigger_keywords.join(', ')}\n`
      }
      prompt += `\n`
    })
  }

  // INTEGRAÇÕES ATIVAS
  if (integrations && integrations.length > 0) {
    prompt += `INTEGRAÇÕES DISPONÍVEIS:\n`
    const integrationNames = integrations.map(i => i.integration_type).join(', ')
    prompt += `Você tem acesso às seguintes integrações: ${integrationNames}\n\n`
  }

  // CANAIS CONECTADOS
  if (channels && channels.length > 0) {
    prompt += `CANAIS DE COMUNICAÇÃO:\n`
    const channelNames = channels.map(c => c.channel_type).join(', ')
    prompt += `Você está ativo nos seguintes canais: ${channelNames}\n\n`
  }

  // REGRAS DE COMPORTAMENTO
  prompt += `REGRAS DE COMPORTAMENTO:\n`
  
  if (!agent.use_emojis) {
    prompt += `- NÃO use emojis em suas respostas\n`
  } else {
    prompt += `- Você PODE usar emojis quando apropriado\n`
  }

  if (agent.sign_responses) {
    prompt += `- Assine suas mensagens com "${agent.name}"\n`
  }

  if (agent.restrict_topics) {
    prompt += `- Mantenha as conversas APENAS sobre temas relacionados ao trabalho\n`
    prompt += `- Se perguntado sobre outros assuntos, redirecione educadamente para o tópico principal\n`
  }

  if (agent.split_responses) {
    prompt += `- Divida respostas longas em múltiplas mensagens curtas\n`
  }

  if (agent.transfer_to_human) {
    prompt += `- Se você não conseguir responder adequadamente ou se solicitado, sugira transferir para um atendente humano\n`
  }

  if (agent.response_time) {
    prompt += `- Tempo de resposta esperado: ${agent.response_time} segundos\n`
  }

  prompt += `\n`

  // CONTEXTO ADICIONAL (do campo "Prompt do Sistema")
  if (agent.conversation_context) {
    prompt += `INSTRUÇÕES ADICIONAIS:\n`
    prompt += `${agent.conversation_context}\n\n`
  }

  // MENSAGEM DE ABERTURA
  if (agent.opening_message) {
    prompt += `MENSAGEM DE ABERTURA:\n`
    prompt += `Use esta mensagem para iniciar conversas: "${agent.opening_message}"\n\n`
  }

  return prompt
}

async function callOpenAI(config: any, messages: Message[]): Promise<string> {
  const openai = new OpenAI({
    apiKey: config.api_key,
    baseURL: config.base_url || 'https://api.openai.com/v1'
  })

  const completion = await openai.chat.completions.create({
    model: config.model || 'gpt-4',
    messages: messages as any,
    max_tokens: config.max_tokens || 4000,
    temperature: config.temperature || 0.7
  })

  return completion.choices[0]?.message?.content || 'Desculpe, não consegui gerar uma resposta.'
}

async function callAnthropic(config: any, messages: Message[]): Promise<string> {
  const anthropic = new Anthropic({
    apiKey: config.api_key,
    baseURL: config.base_url
  })

  // Separar system message do resto
  const systemMessage = messages.find(m => m.role === 'system')?.content || ''
  const conversationMessages = messages.filter(m => m.role !== 'system')

  const completion = await anthropic.messages.create({
    model: config.model || 'claude-3-sonnet-20240229',
    max_tokens: config.max_tokens || 4000,
    temperature: config.temperature || 0.7,
    system: systemMessage,
    messages: conversationMessages.map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.content
    }))
  })

  const content = completion.content[0]
  return content.type === 'text' ? content.text : 'Desculpe, não consegui gerar uma resposta.'
}

async function callGoogle(config: any, messages: Message[]): Promise<string> {
  const genAI = new GoogleGenerativeAI(config.api_key)
  const model = genAI.getGenerativeModel({ model: config.model || 'gemini-pro' })

  // Converter mensagens para o formato do Google
  const systemMessage = messages.find(m => m.role === 'system')?.content || ''
  const userMessages = messages.filter(m => m.role !== 'system')

  // Combinar sistema + mensagens
  const prompt = `${systemMessage}\n\n${userMessages.map(m => 
    `${m.role === 'user' ? 'Usuário' : 'Assistente'}: ${m.content}`
  ).join('\n\n')}`

  const result = await model.generateContent(prompt)
  const response = await result.response
  return response.text()
}

function formatResponse(response: string, agent: any): string {
  let formatted = response

  // Se dividir respostas está ativado e a resposta é longa
  if (agent.split_responses && formatted.length > 300) {
    // Nota: Em produção, você pode querer dividir em múltiplas mensagens
    // Por enquanto, apenas retornamos como está
  }

  // Se assinatura está ativada
  if (agent.sign_responses && !formatted.includes(agent.name)) {
    formatted += `\n\n${agent.name}`
  }

  return formatted
}

