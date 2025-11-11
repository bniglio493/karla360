import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { content } = await request.json()
    
    console.log('🧪 Teste de sendMessage via UI:', { content })
    
    // Simular selectedContactId fixo
    const contactId = 'contact-554899000858'
    const phone = contactId.replace('contact-', '')
    console.log('📱 ContactId simulado:', contactId)
    console.log('📱 Telefone extraído:', phone)
    
    const sentMessage = {
      external_id: `ui-sent-${Date.now()}`,
      contact_phone: phone,
      direction: 'out',
      body: content,
      channel: 'whatsapp',
      created_at: new Date().toISOString(),
      message_type: 'text',
      media_info: null
    }
    
    console.log('📝 Mensagem criada:', sentMessage)
    
    // Adicionar ao store
    const { addMessageToStore } = await import('@/lib/messageStore')
    addMessageToStore(sentMessage)
    console.log('💾 Mensagem adicionada ao store')
    
    // Disparar evento de atualização
    const { eventBus } = await import('@/lib/eventBus')
    eventBus.emit('inbox:newMessage', sentMessage)
    console.log('📡 Evento inbox:newMessage disparado')
    
    return NextResponse.json({ success: true, message: sentMessage })
  } catch (error) {
    console.error('❌ Erro no teste UI:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
