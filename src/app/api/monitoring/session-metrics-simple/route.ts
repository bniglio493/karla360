import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Simular dados de sessões sem depender do banco
    const mockData = {
      success: true,
      timestamp: new Date().toISOString(),
      sessions: {
        active: Math.floor(Math.random() * 5) + 1,
        disconnected: Math.floor(Math.random() * 3),
        qr_pending: Math.floor(Math.random() * 2),
        error: Math.floor(Math.random() * 2),
        total: 0
      },
      agents: [
        {
          id: 'agent-1',
          name: 'Agente Principal',
          status: 'connected',
          phoneNumber: '+5511999999999',
          lastActivity: new Date(Date.now() - 300000).toISOString(),
          messagesToday: Math.floor(Math.random() * 50) + 10
        },
        {
          id: 'agent-2',
          name: 'Agente Backup',
          status: 'disconnected',
          phoneNumber: '+5511888888888',
          lastActivity: new Date(Date.now() - 1800000).toISOString(),
          messagesToday: Math.floor(Math.random() * 20) + 5
        }
      ],
      metrics: {
        totalSessions: Math.floor(Math.random() * 100) + 50,
        avgSessionDuration: Math.floor(Math.random() * 3600) + 1800, // 30min - 1.5h
        messagesPerSession: Math.floor(Math.random() * 20) + 5,
        connectionSuccessRate: Math.random() * 20 + 80 // 80-100%
      },
      trends: {
        sessionsByDay: Array.from({ length: 7 }, (_, i) => ({
          day: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][i],
          sessions: Math.floor(Math.random() * 10) + 5
        })),
        messagesByHour: Array.from({ length: 24 }, (_, i) => ({
          hour: i,
          messages: Math.floor(Math.random() * 20) + 5
        }))
      }
    };

    // Calcular total de sessões
    mockData.sessions.total = mockData.sessions.active + mockData.sessions.disconnected + 
                             mockData.sessions.qr_pending + mockData.sessions.error;

    return NextResponse.json(mockData);

  } catch (error) {
    console.error('❌ Erro ao obter métricas de sessões:', error);
    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
