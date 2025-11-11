import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get('agentId');

    if (!agentId) {
      return NextResponse.json({ error: 'agentId é obrigatório' }, { status: 400 });
    }

    // Simular QR Code para teste
    const qrCode = `2@${Date.now()}@${agentId}@test-qr-code`;
    
    return NextResponse.json({
      success: true,
      message: 'QR Code simulado gerado',
      agentId,
      status: 'qr_pending',
      qrCode: qrCode,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Erro no simulador de QR Code:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

