import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST() {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Tentativa final de criar mensagem...')
    
    const contactId = 'c74f5d68-1812-44c1-8f72-e78583f2d968'
    
    // Tentar usar um valor de channel que sabemos que existe
    const { data: messageData, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Tentativa final - mensagem de teste',
        direction: 'INBOUND',
        channel: 'SMS', // Usar SMS que sabemos que existe
        thread_id: '+5511999888777',
        status: 'DELIVERED',
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004',
        external_id: `test-${Date.now()}`,
        // agent_id: '86daa29f-e088-4ceb-b328-82063e5a2eb8' // Remover agent_id por enquanto
      })
      .select()
      .single()
    
    console.log('Resultado final:', { data: messageData, error: messageError })
    
    if (messageError) {
      return NextResponse.json({
        error: 'Erro na tentativa final',
        details: messageError.message,
        code: messageError.code,
        hint: messageError.hint,
        note: 'O problema persiste com o enum channel_type vs message_channel'
      }, { status: 500 })
    }
    
    // Se funcionou, limpar mensagem de teste
    await supabase.from('messages').delete().eq('id', messageData.id)
    
    return NextResponse.json({
      success: true,
      message: 'Mensagem criada com sucesso na tentativa final!',
      data: messageData,
      note: 'Usando channel SMS que sabemos que existe no enum'
    })
    
  } catch (error) {
    console.error('❌ Erro na tentativa final:', error)
    return NextResponse.json(
      { error: 'Erro na tentativa final', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
