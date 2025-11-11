import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = createServiceClient()
    console.log('🧪 Testando fluxo completo WhatsApp Web...')

    // 1. Buscar contato existente
    const { data: contact, error: contactError } = await supabase
      .from('contacts')
      .select('*')
      .eq('phone', '+5511999888777')
      .single()

    if (contactError || !contact) {
      console.error('Erro ao buscar contato:', contactError)
      return NextResponse.json({ error: 'Contato não encontrado' }, { status: 500 })
    }

    console.log('✅ Contato encontrado:', contact.name)

    // 2. Criar mensagem de entrada
    const { data: inboundMessage, error: inboundError } = await supabase
      .from('messages')
      .insert({
        organization_id: contact.organization_id,
        contact_id: contact.id,
        channel: 'WHATSAPP_WEB',
        direction: 'INBOUND',
        content: 'Olá! Gostaria de saber mais sobre os imóveis disponíveis.',
        thread_id: '+5511999888777',
        status: 'DELIVERED',
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004',
        agent_id: '86daa29f-e088-4ceb-b328-82063e5a2eb8'
      })
      .select()
      .single()

    if (inboundError) {
      console.error('Erro ao criar mensagem de entrada:', inboundError)
      return NextResponse.json({ error: 'Erro ao criar mensagem de entrada' }, { status: 500 })
    }

    console.log('✅ Mensagem de entrada criada:', inboundMessage.id)

    // 3. Aguardar um pouco para o trigger criar a conversa
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 4. Verificar se a conversa foi criada
    const { data: conversation, error: conversationError } = await supabase
      .from('conversations')
      .select(`
        *,
        contacts(name, phone),
        ai_agents(name)
      `)
      .eq('contact_id', contact.id)
      .single()

    if (conversationError) {
      console.error('Erro ao buscar conversa:', conversationError)
      return NextResponse.json({ error: 'Conversa não encontrada' }, { status: 500 })
    }

    console.log('✅ Conversa encontrada:', conversation.id)

    // 5. Criar mensagem de saída (resposta do agente)
    const { data: outboundMessage, error: outboundError } = await supabase
      .from('messages')
      .insert({
        organization_id: contact.organization_id,
        contact_id: contact.id,
        channel: 'WHATSAPP_WEB',
        direction: 'OUTBOUND',
        content: 'Olá! Fico feliz em ajudá-lo com informações sobre imóveis. Que tipo de propriedade você está procurando?',
        thread_id: '+5511999888777',
        status: 'SENT',
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004',
        agent_id: '86daa29f-e088-4ceb-b328-82063e5a2eb8'
      })
      .select()
      .single()

    if (outboundError) {
      console.error('Erro ao criar mensagem de saída:', outboundError)
      return NextResponse.json({ error: 'Erro ao criar mensagem de saída' }, { status: 500 })
    }

    console.log('✅ Mensagem de saída criada:', outboundMessage.id)

    // 6. Buscar todas as mensagens da conversa
    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select('*')
      .eq('contact_id', contact.id)
      .order('created_at', { ascending: true })

    if (messagesError) {
      console.error('Erro ao buscar mensagens:', messagesError)
      return NextResponse.json({ error: 'Erro ao buscar mensagens' }, { status: 500 })
    }

    console.log(`✅ ${messages.length} mensagens encontradas`)

    return NextResponse.json({
      success: true,
      message: 'Fluxo WhatsApp Web testado com sucesso!',
      data: {
        contact: {
          id: contact.id,
          name: contact.name,
          phone: contact.phone
        },
        conversation: {
          id: conversation.id,
          status: conversation.status,
          contact_name: conversation.contacts?.name,
          agent_name: conversation.ai_agents?.name
        },
        messages: messages.map(msg => ({
          id: msg.id,
          direction: msg.direction,
          content: msg.content,
          created_at: msg.created_at
        }))
      }
    })

  } catch (error) {
    console.error('Erro geral:', error)
    return NextResponse.json({ error: 'Erro geral', details: error }, { status: 500 })
  }
}

















