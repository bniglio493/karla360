import { NextRequest, NextResponse } from 'next/server'
import { BaileysManager } from '@/lib/whatsapp-web/baileys-service'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  const { agentId } = params

  try {
    console.log(`🔍 Verificando status Baileys WhatsApp para agente: ${agentId}`)

    // Verificar se existe instância ativa
    const baileysService = BaileysManager.getInstance(agentId)
    const status = baileysService.getStatus()

    // Verificar no banco de dados também
    const supabase = createServiceClient()
    const { data: channel, error: dbError } = await supabase
      .from('ai_agent_channels')
      .select('*')
      .eq('agent_id', agentId)
      .eq('channel_type', 'WHATSAPP_WEB')
      .maybeSingle()

    if (dbError) {
      console.error('❌ Erro ao consultar banco de dados:', dbError)
      return NextResponse.json(
        { error: 'Erro ao consultar status' },
        { status: 500 }
      )
    }

    if (!channel) {
      console.log(`❌ Canal WhatsApp Web não encontrado para agente: ${agentId}`)
      return NextResponse.json(
        { error: 'Canal WhatsApp Web não encontrado' },
        { status: 404 }
      )
    }

    // Combinar status da instância com dados do banco
    const combinedStatus = {
      ...status,
      isConnected: baileysService.isConnected(),
      socketInfo: baileysService.getSocketInfo(),
      lastUpdated: new Date().toISOString()
    }

    console.log(`✅ Status Baileys WhatsApp:`, combinedStatus)

    return NextResponse.json(combinedStatus)

  } catch (error) {
    console.error('❌ Erro ao verificar status Baileys WhatsApp:', error)
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}
