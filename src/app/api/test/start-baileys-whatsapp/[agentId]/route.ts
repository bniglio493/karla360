import { NextRequest, NextResponse } from 'next/server'
import { BaileysManager } from '@/lib/whatsapp-web/baileys-service'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  const { agentId } = params

  try {
    console.log(`🚀 Iniciando Baileys WhatsApp para agente: ${agentId}`)

    // Verificar se o agente existe
    const supabase = createServiceClient()
    const { data: agent, error: agentError } = await supabase
      .from('ai_agents')
      .select('id, name')
      .eq('id', agentId)
      .maybeSingle()

    if (agentError) {
      console.error('❌ Erro ao verificar agente:', agentError)
      return NextResponse.json(
        { error: 'Erro ao verificar agente' },
        { status: 500 }
      )
    }

    if (!agent) {
      console.log(`❌ Agente não encontrado: ${agentId}`)
      return NextResponse.json(
        { error: 'Agente não encontrado' },
        { status: 404 }
      )
    }

    // Verificar se já existe um canal WhatsApp Web
    const { data: existingChannel } = await supabase
      .from('ai_agent_channels')
      .select('*')
      .eq('agent_id', agentId)
      .eq('channel_type', 'WHATSAPP_WEB')
      .maybeSingle()

    if (!existingChannel) {
      console.log(`🔧 Criando canal WhatsApp Web para agente: ${agentId}`)
      
      const { error: channelError } = await supabase
        .from('ai_agent_channels')
        .insert({
          agent_id: agentId,
          channel_type: 'WHATSAPP_WEB',
          is_active: true,
          config: {
            isConnected: false,
            lastUpdated: new Date().toISOString(),
            sessionName: `baileys-agent-${agentId}`
          },
          created_by: '00000000-0000-0000-0000-000000000004',
          updated_by: '00000000-0000-0000-0000-000000000004'
        })

      if (channelError) {
        console.error('❌ Erro ao criar canal:', channelError)
        return NextResponse.json(
          { error: 'Erro ao criar canal WhatsApp Web' },
          { status: 500 }
        )
      }
    }

    // Obter ou criar instância do Baileys
    const baileysService = BaileysManager.getInstance(agentId)
    
    // Inicializar o serviço
    await baileysService.initialize()

    console.log(`✅ Baileys WhatsApp iniciado para agente: ${agentId}`)
    
    return NextResponse.json({
      success: true,
      message: 'Baileys WhatsApp iniciado com sucesso',
      agentId,
      status: baileysService.getStatus()
    })

  } catch (error) {
    console.error('❌ Erro ao iniciar Baileys WhatsApp:', error)
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}
