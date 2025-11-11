import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST() {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Criando mensagem com SQL direto...')
    
    const contactId = 'c74f5d68-1812-44c1-8f72-e78583f2d968'
    
    // Usar SQL direto para contornar o problema do enum
    const { data: messageData, error: messageError } = await supabase
      .rpc('exec_sql', {
        sql: `
          INSERT INTO messages (
            organization_id,
            contact_id,
            content,
            direction,
            channel,
            thread_id,
            status,
            created_at,
            created_by
          ) VALUES (
            '00000000-0000-0000-0000-000000000001',
            '${contactId}',
            'Teste com SQL direto',
            'INBOUND',
            'WHATSAPP'::message_channel,
            '+5511999888777',
            'DELIVERED',
            NOW(),
            '00000000-0000-0000-0000-000000000004'
          )
          RETURNING *;
        `
      })
    
    console.log('Resultado SQL:', { data: messageData, error: messageError })
    
    if (messageError) {
      // Se RPC não funcionar, tentar abordagem alternativa
      console.log('RPC falhou, tentando abordagem alternativa...')
      
      // Tentar inserir sem o campo channel primeiro
      const { data: data1, error: error1 } = await supabase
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
        })
        .select()
        .single()
      
      console.log('Tentativa sem channel:', { data: data1, error: error1 })
      
      if (data1) {
        // Se funcionou sem channel, o campo pode ser opcional
        await supabase.from('messages').delete().eq('id', data1.id)
        return NextResponse.json({
          success: true,
          message: 'Mensagem criada sem channel!',
          data: data1
        })
      }
      
      return NextResponse.json({
        error: 'Erro ao criar mensagem',
        details: error1?.message || messageError.message
      }, { status: 500 })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Mensagem criada com SQL!',
      data: messageData
    })
    
  } catch (error) {
    console.error('❌ Erro na criação:', error)
    return NextResponse.json(
      { error: 'Erro na criação', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















