import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST() {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Criando mensagem sem campo channel...')
    
    const contactId = 'c74f5d68-1812-44c1-8f72-e78583f2d968'
    
    // Tentar inserir sem o campo channel e usar metadata para armazenar o tipo
    const { data: messageData, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Teste sem campo channel',
        direction: 'INBOUND',
        thread_id: '+5511999888777',
        status: 'DELIVERED',
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004',
        metadata: {
          channel: 'WHATSAPP_WEB',
          source: 'whatsapp_web',
          message_type: 'text'
        }
      })
      .select()
      .single()
    
    console.log('Resultado sem channel:', { data: messageData, error: messageError })
    
    if (messageError) {
      return NextResponse.json({
        error: 'Erro ao criar mensagem sem channel',
        details: messageError.message,
        code: messageError.code,
        hint: messageError.hint
      }, { status: 500 })
    }
    
    // Se funcionou, limpar mensagem de teste
    await supabase.from('messages').delete().eq('id', messageData.id)
    
    return NextResponse.json({
      success: true,
      message: 'Mensagem criada com sucesso sem campo channel!',
      data: messageData,
      note: 'Usando metadata para armazenar informações do channel'
    })
    
  } catch (error) {
    console.error('❌ Erro na criação:', error)
    return NextResponse.json(
      { error: 'Erro na criação', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}