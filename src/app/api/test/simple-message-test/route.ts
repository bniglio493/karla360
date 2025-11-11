import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = createServiceClient()
    console.log('🧪 Teste simples de criação de mensagem...')

    // Criar contato primeiro
    const { data: contact, error: contactError } = await supabase
      .from('contacts')
      .insert({
        name: 'Teste Simples',
        phone: '+5511999888777',
        source: 'whatsapp_web',
        organization_id: '00000000-0000-0000-0000-000000000001',
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()

    if (contactError) {
      console.error('Erro ao criar contato:', contactError)
      return NextResponse.json({ error: 'Erro ao criar contato', details: contactError }, { status: 500 })
    }

    console.log('✅ Contato criado:', contact)

    // Tentar criar mensagem com apenas os campos essenciais
    const { data: message, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: contact.organization_id,
        contact_id: contact.id,
        channel: 'WHATSAPP_WEB',
        direction: 'INBOUND',
        content: 'Teste simples de mensagem',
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

















