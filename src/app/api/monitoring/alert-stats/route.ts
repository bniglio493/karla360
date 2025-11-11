import { NextRequest, NextResponse } from 'next/server';
import { alertSystem } from '@/lib/monitoring/alert-system';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get('organizationId');
    const days = parseInt(searchParams.get('days') || '30');

    const stats = await alertSystem.getAlertStats(
      organizationId || undefined,
      days
    );

    return NextResponse.json({
      success: true,
      data: stats,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ [API] Erro ao obter estatísticas de alertas:', error);
    return NextResponse.json(
      { error: 'Erro ao obter estatísticas de alertas' },
      { status: 500 }
    );
  }
}
