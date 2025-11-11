import { NextRequest, NextResponse } from 'next/server';
import { WhatsAppStableService } from '@/lib/whatsapp-web-stable';

// Instância global do serviço
let whatsappService: WhatsAppStableService | null = null;

export async function POST(request: NextRequest) {
  try {
    console.log('🚀 Iniciando WhatsApp Stable Service via API...');
    
    // Se já existe uma instância, retornar status
    if (whatsappService) {
      const status = whatsappService.getStatus();
      return NextResponse.json({
        success: true,
        message: 'Serviço já está rodando',
        status
      });
    }
    
    // Criar nova instância
    whatsappService = new WhatsAppStableService();
    
    // Conectar
    await whatsappService.connect();
    
    return NextResponse.json({
      success: true,
      message: 'WhatsApp Stable Service iniciado com sucesso',
      status: whatsappService.getStatus()
    });
    
  } catch (error) {
    console.error('❌ Erro ao iniciar WhatsApp Stable Service:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro ao iniciar o serviço',
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

export async function GET() {
  try {
    if (!whatsappService) {
      return NextResponse.json({
        success: false,
        message: 'Serviço não está rodando',
        status: null
      });
    }
    
    const status = whatsappService.getStatus();
    
    return NextResponse.json({
      success: true,
      message: 'Status do serviço',
      status
    });
    
  } catch (error) {
    console.error('❌ Erro ao obter status:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro ao obter status',
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
