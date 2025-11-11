import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Simular dados de performance sem depender do banco
    const mockData = {
      success: true,
      timestamp: new Date().toISOString(),
      metrics: {
        avgConnectionTime: Math.random() * 1000 + 500, // 500-1500ms
        totalConnections: Math.floor(Math.random() * 100) + 50,
        avgMessageProcessingTime: Math.random() * 200 + 100, // 100-300ms
        totalMessagesProcessed: Math.floor(Math.random() * 1000) + 500,
        cpuUsage: Math.random() * 100,
        memoryUsage: Math.random() * 2000 + 1000,
        responseTime: Math.random() * 100 + 50,
        uptime: '99.9%'
      },
      charts: {
        connectionTimes: Array.from({ length: 24 }, (_, i) => ({
          hour: i,
          time: Math.random() * 1000 + 500
        })),
        messageVolume: Array.from({ length: 7 }, (_, i) => ({
          day: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][i],
          messages: Math.floor(Math.random() * 100) + 20
        })),
        performance: Array.from({ length: 12 }, (_, i) => ({
          month: i + 1,
          cpu: Math.random() * 100,
          memory: Math.random() * 2000 + 1000
        }))
      }
    };

    return NextResponse.json(mockData);

  } catch (error) {
    console.error('❌ Erro ao obter métricas de performance:', error);
    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
