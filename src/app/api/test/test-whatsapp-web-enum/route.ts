import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Testando enum WHATSAPP_WEB...')
    
    const contactId = '3ec2a0f0-dce8-41ee-8c92-dc3c55c732cb'
    
    // Testar WHATSAPP_WEB
    const { data: messageData, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Teste WHATSAPP_WEB',
        direction: 'INBOUND',
        channel: 'WHATSAPP_WEB',
        thread_id: '+5511999888777',
        status: 'DELIVERED',
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()
    
    console.log('WHATSAPP_WEB result:', { data: messageData, error: messageError })
    
    if (messageData) {
      // Limpar teste
      await supabase.from('messages').delete().eq('id', messageData.id)
    }
    
    // Testar WHATSAPP (sem _WEB)
    const { data: messageData2, error: messageError2 } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Teste WHATSAPP',
        direction: 'INBOUND',
        channel: 'WHATSAPP',
        thread_id: '+5511999888777',
        status: 'DELIVERED',
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()
    
    console.log('WHATSAPP result:', { data: messageData2, error: messageError2 })
    
    if (messageData2) {
      // Limpar teste
      await supabase.from('messages').delete().eq('id', messageData2.id)
    }
    
    return NextResponse.json({
      success: true,
      message: 'Teste de enum concluído',
      results: {
        WHATSAPP_WEB: { success: !!messageData, error: messageError?.message },
        WHATSAPP: { success: !!messageData2, error: messageError2?.message }
      }
    })
    
  } catch (error) {
    console.error('❌ Erro ao testar enum:', error)
    return NextResponse.json(
      { error: 'Erro ao testar enum', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















