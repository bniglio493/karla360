import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Simular dados completos de monitoramento sem depender do banco
    const mockData = {
      success: true,
      timestamp: new Date().toISOString(),
      performance: {
        averageResponseTime: Math.random() * 100 + 50, // 50-150ms
        totalMemoryUsage: Math.random() * 1000 + 500, // 500-1500MB
        cpuUsage: Math.random() * 100, // 0-100%
        messageProcessingRate: Math.random() * 50 + 10, // 10-60 msg/min
        errorRate: Math.random() * 2, // 0-2%
        activeConnections: Math.floor(Math.random() * 20) + 5,
        databaseQueryTime: Math.random() * 50 + 10 // 10-60ms
      },
      alerts: {
        totalAlerts: Math.floor(Math.random() * 20) + 10,
        activeAlerts: Math.floor(Math.random() * 5),
        resolvedAlerts: Math.floor(Math.random() * 15) + 5,
        alertsByType: {
          error: Math.floor(Math.random() * 3),
          warning: Math.floor(Math.random() * 8) + 2,
          info: Math.floor(Math.random() * 10) + 5
        },
        recentAlerts: [
          {
            id: '1',
            alertType: 'info',
            alertName: 'Sistema Funcionando',
            description: 'Todas as funcionalidades estão operacionais',
            status: 'active',
            createdAt: new Date().toISOString(),
            severity: 'low'
          },
          {
            id: '2',
            alertType: 'warning',
            alertName: 'Uso de CPU Alto',
            description: 'CPU usage acima de 80%',
            status: 'active',
            createdAt: new Date(Date.now() - 300000).toISOString(),
            severity: 'medium'
          },
          {
            id: '3',
            alertType: 'error',
            alertName: 'Conexão WhatsApp Perdida',
            description: 'Agente WhatsApp desconectado',
            status: 'resolved',
            createdAt: new Date(Date.now() - 600000).toISOString(),
            resolvedAt: new Date(Date.now() - 300000).toISOString(),
            severity: 'high'
          }
        ]
      },
      sessions: {
        totalSessions: Math.floor(Math.random() * 50) + 20,
        activeSessions: Math.floor(Math.random() * 5) + 1,
        connectedSessions: Math.floor(Math.random() * 3) + 1,
        qrPendingSessions: Math.floor(Math.random() * 2),
        averageSessionDuration: Math.floor(Math.random() * 3600) + 1800, // 30min - 1.5h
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
        ]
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
    console.error('❌ Erro ao obter dados de monitoramento:', error);
    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
