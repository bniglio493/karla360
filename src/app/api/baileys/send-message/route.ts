import { NextRequest, NextResponse } from 'next/server'
import { baileysManager } from '@/lib/whatsapp-baileys'

export async function POST(request: NextRequest) {
  try {
    const { agentId, to, message } = await request.json()

    if (!agentId || !to || !message) {
      return NextResponse.json(
        { error: 'Agent ID, destinatário e mensagem são obrigatórios' },
        { status: 400 }
      )
    }

    console.log(`📤 Enviando mensagem via Baileys: ${agentId} -> ${to}`)

    // Obter instância do serviço
    const service = await baileysManager.getInstance(agentId)
    
    if (!service) {
      return NextResponse.json(
        { error: 'Instância Baileys não encontrada' },
        { status: 404 }
      )
    }

    // Verificar se está conectado
    const status = service.getStatus()
    if (!status.isConnected) {
      return NextResponse.json(
        { error: 'Baileys não está conectado', status },
        { status: 400 }
      )
    }

    // Enviar mensagem
    await service.sendMessage(to, message)

    return NextResponse.json({
      success: true,
      message: 'Mensagem enviada com sucesso',
      agentId,
      to,
      sentAt: new Date().toISOString()
    })

  } catch (error) {
    console.error('❌ Erro ao enviar mensagem via Baileys:', error)
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}
