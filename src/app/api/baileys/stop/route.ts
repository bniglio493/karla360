import { NextRequest, NextResponse } from 'next/server';
import { baileysManager } from '@/lib/baileys/service';

export async function POST(request: NextRequest) {
  try {
    const { agentId } = await request.json();

    if (!agentId) {
      return NextResponse.json({ error: 'agentId é obrigatório' }, { status: 400 });
    }

    // Parar instância via manager
    const result = await baileysManager.stopInstance(agentId);

    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        message: 'Baileys parado com sucesso',
        agentId 
      });
    } else {
      return NextResponse.json({ 
        error: result.error || 'Erro ao parar Baileys'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Erro ao parar Baileys:', error);
    return NextResponse.json({ 
      error: 'Erro ao parar Baileys',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
