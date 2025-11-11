import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST() {
  try {
    const supabase = createServiceClient()
    
    console.log('🔧 Usando workaround para criar mensagem...')
    
    const contactId = 'c74f5d68-1812-44c1-8f72-e78583f2d968'
    
    // WORKAROUND: Usar SQL direto para contornar o problema do enum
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
            'Mensagem via workaround SQL',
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
    
    console.log('Resultado workaround SQL:', { data: messageData, error: messageError })
    
    if (messageError) {
      // Se RPC não funcionar, tentar abordagem alternativa
      console.log('RPC falhou, tentando abordagem alternativa...')
      
      // Abordagem alternativa: Criar mensagem sem channel e depois atualizar via SQL
      const { data: tempData, error: tempError } = await supabase
        .from('messages')
        .insert({
          organization_id: '00000000-0000-0000-0000-000000000001',
          contact_id: contactId,
          content: 'Mensagem temporária para workaround',
          direction: 'INBOUND',
          thread_id: '+5511999888777',
          status: 'DELIVERED',
          created_at: new Date().toISOString(),
          created_by: '00000000-0000-0000-0000-000000000004'
        })
        .select()
        .single()
      
      if (tempError) {
        return NextResponse.json({
          error: 'Workaround falhou',
          details: tempError.message,
          note: 'Não foi possível criar mensagem nem com workaround'
        }, { status: 500 })
      }
      
      // Tentar atualizar o channel via SQL direto
      const { data: updateData, error: updateError } = await supabase
        .rpc('exec_sql', {
          sql: `UPDATE messages SET channel = 'WHATSAPP'::message_channel WHERE id = '${tempData.id}' RETURNING *;`
        })
      
      console.log('Resultado atualização SQL:', { data: updateData, error: updateError })
      
      // Limpar mensagem de teste
      await supabase.from('messages').delete().eq('id', tempData.id)
      
      if (updateData) {
        return NextResponse.json({
          success: true,
          message: 'Workaround funcionou!',
          data: updateData,
          note: 'Mensagem criada e atualizada via SQL direto'
        })
      }
      
      return NextResponse.json({
        error: 'Workaround parcial',
        details: 'Mensagem criada mas não foi possível atualizar channel',
        tempData
      }, { status: 500 })
    }
    
    // Limpar mensagem de teste
    if (messageData && messageData.length > 0) {
      await supabase.from('messages').delete().eq('id', messageData[0].id)
    }
    
    return NextResponse.json({
      success: true,
      message: 'Workaround SQL funcionou!',
      data: messageData,
      note: 'Mensagem criada via SQL direto contornando o problema do enum'
    })
    
  } catch (error) {
    console.error('❌ Erro no workaround:', error)
    return NextResponse.json(
      { error: 'Erro no workaround', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}