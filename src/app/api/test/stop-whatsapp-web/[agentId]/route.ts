import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  try {
    const { agentId } = params
    console.log('🛑 Stopping WhatsApp Web for agent:', agentId)

    // Verificar se o canal existe
    const supabase = createClient()
    const { data: channel, error: channelError } = await supabase
      .from('ai_agent_channels')
      .select('*')
      .eq('agent_id', agentId)
      .eq('channel_type', 'WHATSAPP_WEB')
      .single()

    if (channelError || !channel) {
      return NextResponse.json(
        { error: 'Canal WhatsApp Web não encontrado' },
        { status: 404 }
      )
    }

    // Aqui você pode implementar a lógica para parar o serviço WhatsApp
    // Por enquanto, vamos apenas atualizar o status no banco
    const { error: updateError } = await supabase
      .from('ai_agent_channels')
      .update({
        config: {
          ...channel.config,
          is_connected: false,
          lastUpdated: new Date().toISOString()
        },
        updated_at: new Date().toISOString()
      })
      .eq('id', channel.id)

    if (updateError) {
      console.error('❌ Error updating channel:', updateError)
      return NextResponse.json(
        { error: 'Erro ao atualizar canal' },
        { status: 500 }
      )
    }

    console.log('✅ WhatsApp Web stopped successfully for agent:', agentId)
    
    return NextResponse.json({
      success: true,
      message: 'WhatsApp Web parado com sucesso',
      agentId
    })

  } catch (error) {
    console.error('❌ Error stopping WhatsApp Web:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
