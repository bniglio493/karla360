import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST() {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Criando mensagem com cast explícito...')
    
    const contactId = 'c74f5d68-1812-44c1-8f72-e78583f2d968'
    
    // Tentar usar RPC para inserir com cast explícito
    const { data: messageData, error: messageError } = await supabase
      .rpc('insert_message_with_channel', {
        p_organization_id: '00000000-0000-0000-0000-000000000001',
        p_contact_id: contactId,
        p_content: 'Teste com cast explícito',
        p_direction: 'INBOUND',
        p_channel: 'WHATSAPP',
        p_thread_id: '+5511999888777',
        p_status: 'DELIVERED',
        p_created_by: '00000000-0000-0000-0000-000000000004'
      })
    
    console.log('Resultado com RPC:', { data: messageData, error: messageError })
    
    if (messageError) {
      // Se RPC não existir, tentar inserção direta com diferentes abordagens
      console.log('RPC não existe, tentando inserção direta...')
      
      // Tentativa 1: Inserção normal
      const { data: data1, error: error1 } = await supabase
        .from('messages')
        .insert({
          organization_id: '00000000-0000-0000-0000-000000000001',
          contact_id: contactId,
          content: 'Teste inserção normal',
          direction: 'INBOUND',
          channel: 'WHATSAPP',
          thread_id: '+5511999888777',
          status: 'DELIVERED',
          created_at: new Date().toISOString(),
          created_by: '00000000-0000-0000-0000-000000000004'
        })
        .select()
        .single()
      
      console.log('Tentativa 1:', { data: data1, error: error1 })
      
      if (data1) {
        await supabase.from('messages').delete().eq('id', data1.id)
        return NextResponse.json({
          success: true,
          message: 'Mensagem criada com sucesso!',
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
      message: 'Mensagem criada com RPC!',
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

















