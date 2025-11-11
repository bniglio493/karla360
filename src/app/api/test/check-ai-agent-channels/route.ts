import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = createServiceClient()
    console.log('🔍 Verificando estrutura da tabela ai_agent_channels...')

    // Verificar se a tabela existe e suas colunas
    const { data: columns, error: columnsError } = await supabase
      .from('ai_agent_channels')
      .select('*')
      .limit(1)

    if (columnsError) {
      console.error('Erro ao verificar tabela ai_agent_channels:', columnsError)
      return NextResponse.json({ 
        error: 'Erro ao verificar tabela ai_agent_channels', 
        details: columnsError 
      }, { status: 500 })
    }

    console.log('✅ Tabela ai_agent_channels existe')

    // Tentar criar um registro de teste
    const { data: testChannel, error: testError } = await supabase
      .from('ai_agent_channels')
      .insert({
        agent_id: '00000000-0000-0000-0000-000000000004',
        channel_type: 'WHATSAPP_WEB',
        is_active: true,
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004',
        config: {
          session_name: 'test-session',
          phone_number: '',
          isConnected: false,
          qrCode: null,
          phoneNumber: null,
          error: null,
          lastUpdated: new Date().toISOString()
        }
      })
      .select()
      .single()

    if (testError) {
      console.error('Erro ao criar canal de teste:', testError)
      return NextResponse.json({ 
        error: 'Erro ao criar canal de teste', 
        details: testError 
      }, { status: 500 })
    }

    console.log('✅ Canal de teste criado:', testChannel)

    return NextResponse.json({ 
      success: true, 
      message: 'Tabela ai_agent_channels está funcionando',
      data: testChannel
    })

  } catch (error) {
    console.error('Erro geral:', error)
    return NextResponse.json({ error: 'Erro geral', details: error }, { status: 500 })
  }
}

















