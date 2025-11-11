import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get('agentId');

    if (!agentId) {
      return NextResponse.json({ error: 'agentId é obrigatório' }, { status: 400 });
    }

    console.log(`🚀 Gerando QR Code mock para agente: ${agentId}`);

    // Simular QR Code do WhatsApp com formato correto
    // O WhatsApp espera um QR Code com dados específicos de autenticação
    const timestamp = Date.now();
    const qrData = `2@${timestamp}@${agentId.slice(0, 8)}@Fokus360-${agentId.slice(-8)}`;
    
    // Gerar QR Code como string
    const qrCodeString = await QRCode.toString(qrData, {
      type: 'svg',
      width: 256,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    // Simular delay de geração
    await new Promise(resolve => setTimeout(resolve, 1000));

    return NextResponse.json({
      success: true,
      message: 'QR Code mock gerado (formato WhatsApp)',
      agentId,
      status: 'qr_pending',
      qrCode: qrData, // Dados do QR Code
      qrCodeSvg: qrCodeString, // SVG do QR Code
      timestamp: new Date().toISOString(),
      note: 'Este é um QR Code de demonstração. Para funcionalidade real, configure o Baileys corretamente.'
    });
    
  } catch (error) {
    console.error('Erro ao gerar QR Code mock:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

