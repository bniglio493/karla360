import { NextRequest, NextResponse } from 'next/server'
import { BaileysManager } from '@/lib/whatsapp-web/baileys-service'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  const { agentId } = params

  try {
    console.log(`🛑 Parando Baileys WhatsApp para agente: ${agentId}`)

    // Desconectar instância
    await BaileysManager.removeInstance(agentId)

    // Atualizar status no banco de dados
    const supabase = createServiceClient()
    const { error: updateError } = await supabase
      .from('ai_agent_channels')
      .update({
        config: {
          isConnected: false,
          lastUpdated: new Date().toISOString(),
          sessionName: `baileys-agent-${agentId}`
        },
        updated_at: new Date().toISOString()
      })
      .eq('agent_id', agentId)
      .eq('channel_type', 'WHATSAPP_WEB')

    if (updateError) {
      console.error('❌ Erro ao atualizar status no banco:', updateError)
      return NextResponse.json(
        { error: 'Erro ao atualizar status' },
        { status: 500 }
      )
    }

    console.log(`✅ Baileys WhatsApp parado para agente: ${agentId}`)
    
    return NextResponse.json({
      success: true,
      message: 'Baileys WhatsApp parado com sucesso',
      agentId
    })

  } catch (error) {
    console.error('❌ Erro ao parar Baileys WhatsApp:', error)
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}
