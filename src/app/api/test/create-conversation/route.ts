import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('💬 Criando conversa completa...')
    
    const contactId = 'bdde7fbc-6680-45a6-97f9-06c8d1de90c1' // ID do contato criado anteriormente
    
    // 1. Criar mensagem de entrada
    const { data: messageData, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        channel: 'WHATSAPP_WEB',
        direction: 'INBOUND',
        content: 'Olá! Quero saber sobre imóveis',
        external_id: `test-${Date.now()}`,
        thread_id: '+5511999888777',
        created_at: new Date().toISOString(),
        created_by: null,
        status: 'DELIVERED',
        agent_id: '86daa29f-e088-4ceb-b328-82063e5a2eb8'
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
    
    // 2. Criar conversa
    const { data: conversation, error: conversationError } = await supabase
      .from('conversations')
      .insert({
        contact_id: contactId,
        agent_id: '86daa29f-e088-4ceb-b328-82063e5a2eb8',
        organization_id: '00000000-0000-0000-0000-000000000001',
        status: 'active',
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004',
        metadata: {
          last_activity: new Date().toISOString(),
          message_count: 1,
          channel: 'WHATSAPP_WEB'
        }
      })
      .select()
      .single()
    
    console.log('Conversation result:', { data: conversation, error: conversationError })
    
    if (conversationError) {
      return NextResponse.json({ 
        error: 'Erro ao criar conversa', 
        details: conversationError.message 
      }, { status: 500 })
    }
    
    // 3. Criar resposta automática
    const { data: responseMessage, error: responseError } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        channel: 'WHATSAPP_WEB',
        direction: 'OUTBOUND',
        content: 'Olá! 👋 Sou teste2, seu assistente virtual. Perfeito! 🏠 Vejo que você tem interesse em imóveis. Sou especialista em bgbfgbg e posso te ajudar com informações sobre propriedades, financiamento e muito mais!',
        external_id: `response-${Date.now()}`,
        thread_id: '+5511999888777',
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004',
        status: 'SENT',
        agent_id: '86daa29f-e088-4ceb-b328-82063e5a2eb8'
      })
      .select()
      .single()
    
    console.log('Response result:', { data: responseMessage, error: responseError })
    
    return NextResponse.json({
      success: true,
      message: 'Conversa criada com sucesso!',
      data: {
        contact: contactId,
        message: messageData.id,
        conversation: conversation.id,
        response: responseMessage?.id
      }
    })
    
  } catch (error) {
    console.error('❌ Erro ao criar conversa:', error)
    return NextResponse.json(
      { error: 'Erro ao criar conversa', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















