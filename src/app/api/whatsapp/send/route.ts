import { NextRequest, NextResponse } from 'next/server'

export const runtime = "nodejs"

const WS_URL = process.env.WS_URL || 'http://localhost:8080'

export async function POST(request: NextRequest) {
  try {
    const { to, text, quotedMessageId, fromMeQuoted } = await request.json()

    if (!to || !text) {
      return NextResponse.json(
        { error: 'Parâmetros obrigatórios: to, text' },
        { status: 400 }
      )
    }

    console.log('📤 Enviando mensagem via WS-Bot:', { to, text })

    // Enviar mensagem via WS-Bot
    const response = await fetch(`${WS_URL}/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, text, quotedMessageId, fromMeQuoted })
    })

    if (!response.ok) {
      const error = await response.text()
      console.error('❌ Erro WS-Bot:', response.status, error)
      return NextResponse.json(
        { error: `Erro WS-Bot: ${response.status} ${error}` },
        { status: response.status }
      )
    }

    const result = await response.json()
    console.log('✅ Mensagem enviada com sucesso:', result)

    // Salvar mensagem no store em memória
    try {
      const externalId = result.response?.key?.id || `msg-${Date.now()}`
      
      // Adicionar ao store em memória
      const { addMessageToStore } = await import('@/lib/messageStore')
      addMessageToStore({
        external_id: externalId,
        contact_phone: to,
        direction: 'out',
        body: text,
        channel: 'whatsapp',
        created_at: new Date().toISOString(),
        message_type: 'text',
        media_info: null
      })
      
      console.log('✅ Mensagem adicionada ao store em memória')

      // Disparar evento para atualizar o inbox em tempo real
      const { eventBus } = await import('@/lib/eventBus')
      eventBus.emit('inbox:newMessage', {
        external_id: externalId,
        contact_phone: to,
        direction: 'out',
        body: text,
        channel: 'whatsapp',
        created_at: new Date().toISOString(),
        message_type: 'text',
        media_info: null
      })

    } catch (dbError) {
      console.error('❌ Erro ao salvar no store (não crítico):', dbError)
      // Não falhar o envio se não conseguir salvar no store
    }

    return NextResponse.json({ success: true, result })
  } catch (error) {
    console.error('❌ Erro ao enviar mensagem:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
