import { NextRequest, NextResponse } from 'next/server'

export const runtime = "nodejs"

const WS_URL = process.env.WS_URL || 'http://localhost:8080'

/**
 * Endpoint para iniciar chamada via WhatsApp
 * NOTA: Baileys/WhatsApp não suporta iniciar chamadas programaticamente.
 * Este endpoint informa a limitação e sugere alternativas.
 */
export async function POST(request: NextRequest) {
  try {
    const { to, callType = 'voice' } = await request.json()

    if (!to) {
      return NextResponse.json(
        { error: 'Parâmetro "to" (número do destinatário) é obrigatório' },
        { status: 400 }
      )
    }

    console.log(`📞 Tentativa de iniciar chamada ${callType} via WhatsApp para: ${to}`)

    // Limitar número (remover caracteres especiais)
    const phoneNumber = to.replace(/\D/g, '')
    const formattedPhone = phoneNumber.startsWith('55') ? phoneNumber : `55${phoneNumber}`

    // NOTA: Baileys/WhatsApp não suporta iniciar chamadas diretamente
    // Esta é uma limitação do WhatsApp Web API
    // Retornamos um erro informativo sugerindo alternativas

    return NextResponse.json({
      success: false,
      error: 'Baileys/WhatsApp não suporta iniciar chamadas programaticamente',
      message: 'O WhatsApp não oferece API para iniciar chamadas de voz ou vídeo. Use o aplicativo WhatsApp diretamente.',
      alternative: {
        whatsappLink: `https://wa.me/${formattedPhone}`,
        phoneLink: `tel:+${formattedPhone}`,
        message: 'Abra o WhatsApp manualmente para iniciar a chamada'
      },
      limitations: [
        'WhatsApp não possui API oficial para chamadas',
        'Baileys é limitado a mensagens (texto, mídia)',
        'Chamadas requerem interação manual no app'
      ]
    }, { status: 501 }) // 501 = Not Implemented

  } catch (error) {
    console.error('❌ Erro ao processar solicitação de chamada:', error)
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}

