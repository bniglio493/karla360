import { NextRequest, NextResponse } from 'next/server';
import { performanceMetricsCollector } from '@/lib/monitoring/performance-metrics';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get('organizationId');
    const timeRange = parseInt(searchParams.get('timeRange') || '60');

    const stats = await performanceMetricsCollector.getPerformanceStats(
      organizationId || undefined,
      timeRange
    );

    return NextResponse.json({
      success: true,
      data: stats,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ [API] Erro ao obter estatísticas de performance:', error);
    return NextResponse.json(
      { error: 'Erro ao obter estatísticas de performance' },
      { status: 500 }
    );
  }
}
