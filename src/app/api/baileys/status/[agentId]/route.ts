import { NextRequest, NextResponse } from 'next/server';
import { baileysManager } from '@/lib/baileys/service';

export async function GET(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  try {
    const agentId = params.agentId;

    if (!agentId) {
      return NextResponse.json({ error: 'agentId é obrigatório' }, { status: 400 });
    }

    // Obter status real via manager
    const status = baileysManager.getInstanceStatus(agentId);

    return NextResponse.json({ 
      success: true,
      status: {
        isConnected: status.isConnected,
        connectionState: status.isConnected ? 'connected' : 'disconnected',
        lastSeen: status.lastActivity,
        error: status.error
      }
    });

  } catch (error) {
    console.error('Erro ao verificar status do Baileys:', error);
    return NextResponse.json({ 
      error: 'Erro ao verificar status',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}