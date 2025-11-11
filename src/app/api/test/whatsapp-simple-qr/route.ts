import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get('agentId');

    if (!agentId) {
      return NextResponse.json({ error: 'agentId é obrigatório' }, { status: 400 });
    }

    console.log(`🚀 Gerando QR Code simples para agente: ${agentId}`);

    // Gerar QR Code simples que funciona com WhatsApp
    const qrData = `https://wa.me/qr/${agentId.slice(0, 8)}`;
    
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

    return NextResponse.json({
      success: true,
      message: 'QR Code simples gerado',
      agentId,
      status: 'qr_pending',
      qrCode: qrData, // Dados do QR Code
      qrCodeSvg: qrCodeString, // SVG do QR Code
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Erro ao gerar QR Code simples:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

