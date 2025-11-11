import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = createServiceClient()
    console.log('🔍 Verificando estrutura completa da tabela ai_agent_channels...')

    // Tentar buscar todos os registros para ver a estrutura
    const { data: allChannels, error: allError } = await supabase
      .from('ai_agent_channels')
      .select('*')
      .limit(5)

    if (allError) {
      console.error('Erro ao buscar canais:', allError)
      return NextResponse.json({ 
        error: 'Erro ao buscar canais', 
        details: allError 
      }, { status: 500 })
    }

    console.log('✅ Canais encontrados:', allChannels)

    // Tentar criar um registro com diferentes nomes de coluna
    const testData = {
      agent_id: '00000000-0000-0000-0000-000000000004',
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
    }

    // Tentar com 'channel' em vez de 'channel_type'
    const { data: channel1, error: error1 } = await supabase
      .from('ai_agent_channels')
      .insert({
        ...testData,
        channel: 'WHATSAPP_WEB'
      })
      .select()
      .single()

    if (!error1) {
      console.log('✅ Canal criado com coluna "channel":', channel1)
      return NextResponse.json({ 
        success: true, 
        message: 'Coluna correta é "channel"',
        data: channel1
      })
    }

    console.log('❌ Erro com "channel":', error1)

    // Tentar com 'type'
    const { data: channel2, error: error2 } = await supabase
      .from('ai_agent_channels')
      .insert({
        ...testData,
        type: 'WHATSAPP_WEB'
      })
      .select()
      .single()

    if (!error2) {
      console.log('✅ Canal criado com coluna "type":', channel2)
      return NextResponse.json({ 
        success: true, 
        message: 'Coluna correta é "type"',
        data: channel2
      })
    }

    console.log('❌ Erro com "type":', error2)

    return NextResponse.json({ 
      error: 'Não foi possível determinar a estrutura correta',
      details: { error1, error2, existingData: allChannels }
    }, { status: 500 })

  } catch (error) {
    console.error('Erro geral:', error)
    return NextResponse.json({ error: 'Erro geral', details: error }, { status: 500 })
  }
}

















