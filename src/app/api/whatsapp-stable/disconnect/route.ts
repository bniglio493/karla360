import { NextRequest, NextResponse } from 'next/server';
import { WhatsAppStableService } from '@/lib/whatsapp-web-stable';

// Instância global do serviço
let whatsappService: WhatsAppStableService | null = null;

export async function POST(request: NextRequest) {
  try {
    if (!whatsappService) {
      return NextResponse.json({
        success: false,
        message: 'Serviço não está rodando'
      });
    }
    
    // Desconectar
    await whatsappService.disconnect();
    whatsappService = null;
    
    return NextResponse.json({
      success: true,
      message: 'WhatsApp Stable Service desconectado com sucesso'
    });
    
  } catch (error) {
    console.error('❌ Erro ao desconectar:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro ao desconectar o serviço',
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!whatsappService) {
      return NextResponse.json({
        success: false,
        message: 'Serviço não está rodando'
      });
    }
    
    // Limpar sessão
    await whatsappService.clearSession();
    whatsappService = null;
    
    return NextResponse.json({
      success: true,
      message: 'Sessão limpa com sucesso'
    });
    
  } catch (error) {
    console.error('❌ Erro ao limpar sessão:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro ao limpar sessão',
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
