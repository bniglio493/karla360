import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('💬 Adicionando mensagem à conversa...')
    
    const contactId = 'bdde7fbc-6680-45a6-97f9-06c8d1de90c1'
    const conversationId = 'aea229f0-5360-417b-984b-1a97fe132b5c'
    
    // Criar mensagem de entrada
    const { data: messageData, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        channel: 'WHATSAPP_WEB',
        direction: 'INBOUND',
        content: 'Olá! Quero saber sobre imóveis na região',
        external_id: `test-${Date.now()}`,
        thread_id: '+5511999888777',
        created_at: new Date().toISOString(),
        created_by: null,
        status: 'DELIVERED'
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
        channel: 'WHATSAPP_WEB',
        direction: 'OUTBOUND',
        content: 'Olá! 👋 Sou teste2, seu assistente virtual. Perfeito! 🏠 Vejo que você tem interesse em imóveis na região. Sou especialista em bgbfgbg e posso te ajudar com informações sobre propriedades, financiamento e muito mais!',
        external_id: `response-${Date.now()}`,
        thread_id: '+5511999888777',
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004',
        status: 'SENT'
      })
      .select()
      .single()
    
    console.log('Response result:', { data: responseMessage, error: responseError })
    
    return NextResponse.json({
      success: true,
      message: 'Mensagens adicionadas com sucesso!',
      data: {
        conversation: conversationId,
        message: messageData.id,
        response: responseMessage?.id
      }
    })
    
  } catch (error) {
    console.error('❌ Erro ao adicionar mensagem:', error)
    return NextResponse.json(
      { error: 'Erro ao adicionar mensagem', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















