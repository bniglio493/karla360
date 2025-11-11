import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('💬 Criando mensagem simples...')
    
    const contactId = '7589830e-decf-447f-bda6-4aa0abdf17a5'
    
    // Criar mensagem sem campos problemáticos
    const { data: messageData, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Olá! Quero saber sobre imóveis na região',
        direction: 'INBOUND',
        channel: 'WHATSAPP_WEB',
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
    
    // Criar resposta automática
    const { data: responseMessage, error: responseError } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Olá! 👋 Sou teste2, seu assistente virtual. Perfeito! 🏠 Vejo que você tem interesse em imóveis na região. Sou especialista em bgbfgbg e posso te ajudar com informações sobre propriedades, financiamento e muito mais!',
        direction: 'OUTBOUND',
        channel: 'WHATSAPP_WEB',
        thread_id: '+5511999888777',
        status: 'SENT',
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()
    
    console.log('Response result:', { data: responseMessage, error: responseError })
    
    return NextResponse.json({
      success: true,
      message: 'Mensagens criadas com sucesso!',
      data: {
        message: messageData.id,
        response: responseMessage?.id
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
