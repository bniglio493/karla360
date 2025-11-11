import { NextRequest, NextResponse } from 'next/server';
import { connectWhatsAppAgent } from '@/services/whatsapp/WhatsAppAgentService';

interface WhatsAppAgentConfig {
  agentId: string;
  organizationId: string;
  autoReconnect?: boolean;
  maxRetries?: number;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get('agentId');

    if (!agentId) {
      return NextResponse.json({ error: 'agentId é obrigatório' }, { status: 400 });
    }

    // Configuração de teste
    const config: WhatsAppAgentConfig = {
      agentId,
      organizationId: 'test-org-id',
      autoReconnect: true,
      maxRetries: 3
    };

    try {
      // Tentar conectar o agente
      const result = await connectWhatsAppAgent(config);
      
      return NextResponse.json({
        success: true,
        message: 'Agente WhatsApp conectado com sucesso',
        agentId,
        status: 'connected',
        qrCode: result.qrCode,
        phoneNumber: result.phoneNumber,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      return NextResponse.json({
        success: false,
        message: 'Erro ao conectar agente WhatsApp',
        agentId,
        status: 'error',
        error: error instanceof Error ? error.message : 'Erro desconhecido',
        timestamp: new Date().toISOString()
      });
    }
  } catch (error) {
    console.error('Erro na API de status do agente WhatsApp:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
