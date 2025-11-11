import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🧪 Simulando mensagem WhatsApp Web...')
    
    const { agentId, phoneNumber = '+5511999999999', message = 'Olá! Teste de mensagem' } = await request.json()
    
    if (!agentId) {
      return NextResponse.json({ error: 'Agent ID é obrigatório' }, { status: 400 })
    }
    
    // 1. Criar contato
    const { data: contact, error: contactError } = await supabase
      .from('contacts')
      .insert({
        name: `Teste ${phoneNumber}`,
        phone: phoneNumber,
        source: 'whatsapp_web',
        organization_id: '00000000-0000-0000-0000-000000000001',
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004',
        tags: ['whatsapp-web', 'teste']
      })
      .select()
      .single()
    
    if (contactError) {
      console.error('Erro ao criar contato:', contactError)
      return NextResponse.json({ error: 'Erro ao criar contato' }, { status: 500 })
    }
    
    console.log('✅ Contato criado:', contact.id)
    
    // 2. Criar conversa primeiro (para evitar problemas com trigger)
    const { data: conversation, error: conversationError } = await supabase
      .from('conversations')
      .insert({
        contact_id: contact.id,
        agent_id: agentId,
        status: 'ai_handling',
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()
    
    if (conversationError) {
      console.error('Erro ao criar conversa:', conversationError)
      return NextResponse.json({ error: 'Erro ao criar conversa' }, { status: 500 })
    }
    
    console.log('✅ Conversa criada:', conversation.id)
    
    // 3. Criar mensagem de entrada
    const { data: messageData, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contact.id,
        channel: 'WHATSAPP_WEB',
        direction: 'INBOUND',
        content: message,
        external_id: `test-${Date.now()}`,
        thread_id: phoneNumber,
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004', // Adicionado campo obrigatório
        status: 'DELIVERED',
        agent_id: agentId
      })
      .select()
      .single()
    
    if (messageError) {
      console.error('Erro ao criar mensagem:', messageError)
      return NextResponse.json({ error: 'Erro ao criar mensagem' }, { status: 500 })
    }
    
    console.log('✅ Mensagem criada:', messageData.id)
    
    // 4. Criar resposta automática
    const { data: responseMessage, error: responseError } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contact.id,
        channel: 'WHATSAPP_WEB',
        direction: 'OUTBOUND',
        content: `Olá! 👋 Sou teste2, seu assistente virtual. Obrigado pela sua mensagem: "${message}". Como posso ajudá-lo hoje?`,
        external_id: `response-${Date.now()}`,
        thread_id: phoneNumber,
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004', // Adicionado campo obrigatório
        status: 'SENT',
        agent_id: agentId
      })
      .select()
      .single()
    
    if (responseError) {
      console.error('Erro ao criar resposta:', responseError)
    } else {
      console.log('✅ Resposta criada:', responseMessage.id)
    }
    
    console.log('🎉 Simulação concluída!')
    
    return NextResponse.json({
      success: true,
      message: 'Mensagem WhatsApp Web simulada com sucesso!',
      data: {
        contact: contact.id,
        message: messageData.id,
        conversation: conversation.id,
        response: responseMessage?.id
      }
    })
    
  } catch (error) {
    console.error('❌ Erro na simulação:', error)
    return NextResponse.json(
      { error: 'Erro na simulação' },
      { status: 500 }
    )
  }
}
