import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { contactId, content } = await request.json()
    
    console.log('🧪 Teste de sendMessage:', { contactId, content })
    
    // Simular a função sendMessage do hook
    const phone = contactId.replace('contact-', '')
    console.log('📱 Telefone extraído:', phone)
    
    const sentMessage = {
      external_id: `test-sent-${Date.now()}`,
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
    console.error('❌ Erro no teste:', error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}
