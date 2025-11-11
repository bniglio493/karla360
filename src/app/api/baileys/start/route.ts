import { NextRequest, NextResponse } from 'next/server';
import { baileysManager } from '@/lib/baileys/service';

export async function POST(request: NextRequest) {
  try {
    const { agentId } = await request.json();

    if (!agentId) {
      return NextResponse.json({ error: 'agentId é obrigatório' }, { status: 400 });
    }

    // Iniciar instância via manager
    const result = await baileysManager.startInstance(agentId);

    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        message: 'Baileys iniciado com sucesso',
        agentId,
        qrCode: result.qrCode
      });
    } else {
      return NextResponse.json({ 
        error: result.error || 'Erro ao iniciar Baileys'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Erro ao iniciar Baileys:', error);
    return NextResponse.json({ 
      error: 'Erro ao iniciar Baileys',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}