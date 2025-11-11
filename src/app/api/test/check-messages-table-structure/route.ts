import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Verificando estrutura da tabela messages...')
    
    // Tentar inserir uma mensagem sem o campo channel para ver se é obrigatório
    const contactId = 'c74f5d68-1812-44c1-8f72-e78583f2d968'
    
    const { data: messageData, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Teste sem channel',
        direction: 'INBOUND',
        thread_id: '+5511999888777',
        status: 'DELIVERED',
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004'
        // Sem campo channel
      })
      .select()
      .single()
    
    console.log('Resultado sem channel:', { data: messageData, error: messageError })
    
    // Se funcionou, limpar
    if (messageData) {
      await supabase.from('messages').delete().eq('id', messageData.id)
    }
    
    // Tentar com channel como string simples
    const { data: messageData2, error: messageError2 } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Teste com channel string',
        direction: 'INBOUND',
        channel: 'WHATSAPP',
        thread_id: '+5511999888777',
        status: 'DELIVERED',
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()
    
    console.log('Resultado com channel string:', { data: messageData2, error: messageError2 })
    
    // Se funcionou, limpar
    if (messageData2) {
      await supabase.from('messages').delete().eq('id', messageData2.id)
    }
    
    return NextResponse.json({
      success: true,
      message: 'Verificação de estrutura concluída',
      results: {
        withoutChannel: { success: !!messageData, error: messageError?.message },
        withChannel: { success: !!messageData2, error: messageError2?.message }
      }
    })
    
  } catch (error) {
    console.error('❌ Erro na verificação:', error)
    return NextResponse.json(
      { error: 'Erro na verificação', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















