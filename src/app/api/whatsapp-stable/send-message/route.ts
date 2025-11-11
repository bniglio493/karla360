import { NextRequest, NextResponse } from 'next/server';
import { WhatsAppStableService } from '@/lib/whatsapp-web-stable';

// Instância global do serviço
let whatsappService: WhatsAppStableService | null = null;

export async function POST(request: NextRequest) {
  try {
    const { to, message } = await request.json();
    
    if (!to || !message) {
      return NextResponse.json({
        success: false,
        message: 'Parâmetros "to" e "message" são obrigatórios'
      }, { status: 400 });
    }
    
    // Se não existe instância, criar uma
    if (!whatsappService) {
      whatsappService = new WhatsAppStableService();
      await whatsappService.connect();
    }
    
    // Verificar se está conectado
    const status = whatsappService.getStatus();
    if (!status.isConnected) {
      return NextResponse.json({
        success: false,
        message: 'Serviço não está conectado',
        status
      }, { status: 503 });
    }
    
    // Enviar mensagem
    await whatsappService.sendMessage(to, message);
    
    return NextResponse.json({
      success: true,
      message: 'Mensagem enviada com sucesso'
    });
    
  } catch (error) {
    console.error('❌ Erro ao enviar mensagem:', error);
    return NextResponse.json({
      success: false,
      message: 'Erro ao enviar mensagem',
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
