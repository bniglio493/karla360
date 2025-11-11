import { NextRequest, NextResponse } from 'next/server'
import { disconnectBaileys, clearBaileysCredentials } from '@/lib/whatsapp-baileys'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  try {
    const { agentId } = params
    const { clearCredentials = false } = await request.json()

    if (!agentId) {
      return NextResponse.json(
        { error: 'Agent ID é obrigatório' },
        { status: 400 }
      )
    }

    console.log(`🔌 Desconectando Baileys para agente: ${agentId}`)

    if (clearCredentials) {
      // Limpar credenciais (logout completo)
      await clearBaileysCredentials(agentId)
      console.log('🗑️ Credenciais removidas')
    } else {
      // Apenas desconectar
      await disconnectBaileys(agentId)
      console.log('🔌 Desconectado')
    }

    // Atualizar status no banco de dados
    const supabase = createServiceClient()
    if (supabase) {
      const { error } = await supabase
        .from('ai_agent_channels')
        .update({
          is_active: false,
          updated_at: new Date().toISOString()
        })
        .eq('agent_id', agentId)
        .eq('channel_type', 'BAILEYS')

      if (error) {
        console.error('❌ Erro ao atualizar canal no banco:', error)
      } else {
        console.log('✅ Status do canal atualizado no banco de dados')
      }
    }

    return NextResponse.json({
      success: true,
      message: clearCredentials ? 'Credenciais removidas com sucesso' : 'Desconectado com sucesso',
      agentId,
      clearedCredentials: clearCredentials
    })

  } catch (error) {
    console.error('❌ Erro ao desconectar Baileys:', error)
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}
