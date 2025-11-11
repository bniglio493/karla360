import { NextRequest, NextResponse } from 'next/server';
import { whatsappSessionPersistence } from '@/lib/whatsapp/session-persistence';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get('organizationId');

    const metrics = await whatsappSessionPersistence.getSessionMetrics(
      organizationId || undefined
    );

    return NextResponse.json({
      success: true,
      data: metrics,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ [API] Erro ao obter métricas de sessão:', error);
    return NextResponse.json(
      { error: 'Erro ao obter métricas de sessão' },
      { status: 500 }
    );
  }
}
