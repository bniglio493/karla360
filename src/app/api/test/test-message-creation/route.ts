import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = createServiceClient()
    console.log('🧪 Testando criação de mensagem após correção do schema...')

    // Buscar um contato existente
    let { data: contact, error: contactError } = await supabase
      .from('contacts')
      .select('id, organization_id')
      .limit(1)
      .single()

    if (contactError || !contact) {
      console.log('Nenhum contato encontrado, criando um...')
      
      // Criar contato de teste
      const { data: newContact, error: createContactError } = await supabase
        .from('contacts')
        .insert({
          name: 'Teste WhatsApp',
          phone: '+5511999888777',
          source: 'whatsapp_web',
          organization_id: '00000000-0000-0000-0000-000000000001',
          created_by: '00000000-0000-0000-0000-000000000004',
          updated_by: '00000000-0000-0000-0000-000000000004'
        })
        .select()
        .single()

      if (createContactError) {
        console.error('Erro ao criar contato:', createContactError)
        return NextResponse.json({ error: 'Erro ao criar contato', details: createContactError }, { status: 500 })
      }

      contact = newContact
    }

    console.log('Contato encontrado/criado:', contact)

    // Tentar criar mensagem com channel correto
    const { data: message, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: contact.organization_id,
        contact_id: contact.id,
        channel: 'WHATSAPP_WEB', // Usar o valor correto do enum
        direction: 'INBOUND',
        content: 'Teste de mensagem após correção do schema',
        thread_id: '+5511999888777',
        status: 'DELIVERED',
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()

    if (messageError) {
      console.error('Erro ao criar mensagem:', messageError)
      return NextResponse.json({ 
        error: 'Erro ao criar mensagem', 
        details: messageError
      }, { status: 500 })
    }

    console.log('✅ Mensagem criada com sucesso:', message)

    return NextResponse.json({ 
      success: true, 
      message: 'Mensagem criada com sucesso!',
      data: message
    })

  } catch (error) {
    console.error('Erro geral:', error)
    return NextResponse.json({ error: 'Erro geral', details: error }, { status: 500 })
  }
}
