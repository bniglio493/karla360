import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Simular dados de alertas sem depender do banco
    const mockData = {
      success: true,
      timestamp: new Date().toISOString(),
      stats: {
        activeErrors: Math.floor(Math.random() * 3),
        activeWarnings: Math.floor(Math.random() * 5) + 1,
        totalAlerts: Math.floor(Math.random() * 20) + 10,
        resolvedToday: Math.floor(Math.random() * 15) + 5
      },
      alerts: [
        {
          id: '1',
          type: 'info',
          name: 'Sistema Funcionando',
          description: 'Todas as funcionalidades estão operacionais',
          status: 'active',
          created_at: new Date().toISOString(),
          severity: 'low'
        },
        {
          id: '2',
          type: 'warning',
          name: 'Uso de CPU Alto',
          description: 'CPU usage acima de 80%',
          status: 'active',
          created_at: new Date(Date.now() - 300000).toISOString(),
          severity: 'medium'
        },
        {
          id: '3',
          type: 'error',
          name: 'Conexão WhatsApp Perdida',
          description: 'Agente WhatsApp desconectado',
          status: 'resolved',
          created_at: new Date(Date.now() - 600000).toISOString(),
          resolved_at: new Date(Date.now() - 300000).toISOString(),
          severity: 'high'
        }
      ],
      trends: {
        alertsByType: {
          error: Math.floor(Math.random() * 5),
          warning: Math.floor(Math.random() * 8) + 2,
          info: Math.floor(Math.random() * 10) + 5
        },
        alertsBySeverity: {
          high: Math.floor(Math.random() * 3),
          medium: Math.floor(Math.random() * 6) + 2,
          low: Math.floor(Math.random() * 12) + 5
        }
      }
    };

    return NextResponse.json(mockData);

  } catch (error) {
    console.error('❌ Erro ao obter estatísticas de alertas:', error);
    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
