import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = createServiceClient()
    console.log('🧪 Testando fluxo simples...')

    // 1. Buscar contato existente
    const { data: contact, error: contactError } = await supabase
      .from('contacts')
      .select('*')
      .eq('phone', '+5511999888777')
      .single()

    if (contactError || !contact) {
      console.error('Erro ao buscar contato:', contactError)
      return NextResponse.json({ error: 'Contato não encontrado', details: contactError }, { status: 500 })
    }

    console.log('✅ Contato encontrado:', contact.name)

    // 2. Criar mensagem sem agent_id primeiro
    const { data: message, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: contact.organization_id,
        contact_id: contact.id,
        channel: 'WHATSAPP_WEB',
        direction: 'INBOUND',
        content: 'Teste de mensagem simples',
        thread_id: '+5511999888777',
        status: 'DELIVERED',
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()

    if (messageError) {
      console.error('Erro ao criar mensagem:', messageError)
      return NextResponse.json({ error: 'Erro ao criar mensagem', details: messageError }, { status: 500 })
    }

    console.log('✅ Mensagem criada:', message.id)

    // 3. Verificar se a conversa foi criada automaticamente
    const { data: conversation, error: conversationError } = await supabase
      .from('conversations')
      .select('*')
      .eq('contact_id', contact.id)
      .single()

    if (conversationError) {
      console.log('⚠️ Conversa não encontrada (pode ser normal se o trigger não funcionou):', conversationError)
    } else {
      console.log('✅ Conversa criada automaticamente:', conversation.id)
    }

    return NextResponse.json({
      success: true,
      message: 'Fluxo simples testado com sucesso!',
      data: {
        contact: {
          id: contact.id,
          name: contact.name,
          phone: contact.phone
        },
        message: {
          id: message.id,
          content: message.content,
          direction: message.direction,
          created_at: message.created_at
        },
        conversation: conversation ? {
          id: conversation.id,
          status: conversation.status
        } : null
      }
    })

  } catch (error) {
    console.error('Erro geral:', error)
    return NextResponse.json({ error: 'Erro geral', details: error }, { status: 500 })
  }
}

















