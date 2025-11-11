import { NextRequest, NextResponse } from 'next/server'

const WS_URL = process.env.WS_URL || 'http://localhost:8080'

export async function POST(request: NextRequest) {
  try {
    const { to, messageId, emoji, fromMe } = await request.json()

    if (!to || !messageId || !emoji) {
      return NextResponse.json(
        { error: 'Parâmetros obrigatórios: to, messageId, emoji' },
        { status: 400 }
      )
    }

    console.log('👍 Enviando reação via WS-Bot:', { to, messageId, emoji })

    // Enviar reação via WS-Bot
    const response = await fetch(`${WS_URL}/react`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, messageId, emoji, fromMe })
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
    console.log('✅ Reação enviada com sucesso:', result)

    try {
      // Atualizar store e disparar evento de reação para persistir no Inbox
      const { updateMessageReaction } = await import('@/lib/messageStore')
      updateMessageReaction(messageId, emoji)

      const { eventBus } = await import('@/lib/eventBus')
      eventBus.emit('inbox:newMessage', {
        external_id: `reaction-${Date.now()}`,
        contact_phone: to,
        direction: fromMe ? 'out' : 'in',
        body: emoji,
        channel: 'whatsapp',
        created_at: new Date().toISOString(),
        message_type: 'reaction',
        media_info: { emoji },
        event_type: 'reaction',
        target_external_id: messageId
      })
    } catch (e) {
      console.error('⚠️ Falha ao persistir reação no store/eventBus (não crítico):', e)
    }

    return NextResponse.json({ success: true, result })
  } catch (error) {
    console.error('❌ Erro ao enviar reação:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
