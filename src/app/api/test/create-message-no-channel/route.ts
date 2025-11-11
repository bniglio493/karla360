import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('💬 Criando mensagem sem channel...')
    
    const contactId = 'aa572dc0-f48f-4e27-9852-51c9bb4a66fd'
    
    // Criar mensagem sem campo channel
    const { data: messageData, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Olá! Quero saber sobre imóveis na região',
        direction: 'INBOUND',
        thread_id: '+5511999888777',
        status: 'DELIVERED',
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()
    
    console.log('Message result:', { data: messageData, error: messageError })
    
    if (messageError) {
      return NextResponse.json({ 
        error: 'Erro ao criar mensagem', 
        details: messageError.message 
      }, { status: 500 })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Mensagem criada com sucesso!',
      data: {
        message: messageData.id
      }
    })
    
  } catch (error) {
    console.error('❌ Erro ao criar mensagem:', error)
    return NextResponse.json(
      { error: 'Erro ao criar mensagem', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















