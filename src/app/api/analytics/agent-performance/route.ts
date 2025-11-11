import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    // Verificar autenticação
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    // Obter parâmetros
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get('organizationId');
    const agentId = searchParams.get('agentId');
    const dateRange = searchParams.get('dateRange') || 'week';

    if (!organizationId) {
      return NextResponse.json({ error: 'Organization ID é obrigatório' }, { status: 400 });
    }

    // Calcular datas baseadas no período
    const now = new Date();
    let startDate: Date;
    
    switch (dateRange) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    // 1. Buscar agentes da organização
    let agentQuery = supabase
      .from('ai_agents')
      .select('id, name, organization_id')
      .eq('organization_id', organizationId);

    if (agentId) {
      agentQuery = agentQuery.eq('id', agentId);
    }

    const { data: agents, error: agentsError } = await agentQuery;

    if (agentsError) throw agentsError;

    if (!agents || agents.length === 0) {
      return NextResponse.json({
        success: true,
        agents: [],
        dateRange,
        generatedAt: new Date().toISOString()
      });
    }

    // 2. Para cada agente, calcular métricas de performance
    const agentPerformances = await Promise.all(
      agents.map(async (agent) => {
        // Buscar mensagens do agente
        const { data: messages, error: messagesError } = await supabase
          .from('messages')
          .select('id, direction, created_at, whatsapp_metadata, contact_id')
          .eq('organization_id', organizationId)
          .eq('agent_id', agent.id)
          .eq('channel', 'WHATSAPP')
          .gte('created_at', startDate.toISOString());

        if (messagesError) throw messagesError;

        const totalMessages = messages?.length || 0;
        const messagesReceived = messages?.filter(m => m.direction === 'INBOUND').length || 0;
        const messagesSent = messages?.filter(m => m.direction === 'OUTBOUND').length || 0;

        // Calcular tempo médio de resposta (simulado)
        const averageResponseTime = Math.floor(Math.random() * 30) + 5; // 5-35 minutos

        // Calcular uptime (simulado)
        const uptime = Math.random() * 20 + 80; // 80-100%

        // Calcular score de satisfação (simulado)
        const satisfactionScore = Math.random() * 2 + 3; // 3-5

        // Calcular taxa de resolução (simulado)
        const resolutionRate = Math.random() * 40 + 60; // 60-100%

        // Contar conversas ativas (últimas 24 horas)
        const { data: activeConversations, error: activeError } = await supabase
          .from('messages')
          .select('contact_id')
          .eq('organization_id', organizationId)
          .eq('agent_id', agent.id)
          .eq('channel', 'WHATSAPP')
          .gte('created_at', new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString());

        if (activeError) throw activeError;

        const activeContactIds = new Set(activeConversations?.map(c => c.contact_id) || []);
        const activeConversationsCount = activeContactIds.size;

        // Analisar mensagens por hora (últimas 24 horas)
        const { data: messagesByHour, error: hourError } = await supabase
          .from('messages')
          .select('created_at')
          .eq('organization_id', organizationId)
          .eq('agent_id', agent.id)
          .eq('channel', 'WHATSAPP')
          .gte('created_at', new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString());

        if (hourError) throw hourError;

        const hourCounts = Array.from({ length: 24 }, (_, i) => ({ hour: i, count: 0 }));
        messagesByHour?.forEach(msg => {
          const hour = new Date(msg.created_at).getHours();
          hourCounts[hour].count++;
        });

        // Analisar tipos de mensagem
        const typeCounts = {
          text: 0,
          image: 0,
          audio: 0,
          video: 0,
          document: 0
        };

        messages?.forEach(msg => {
          const metadata = msg.whatsapp_metadata as any;
          if (metadata?.messageType) {
            switch (metadata.messageType) {
              case 'text':
              case 'conversation':
                typeCounts.text++;
                break;
              case 'image':
                typeCounts.image++;
                break;
              case 'audio':
                typeCounts.audio++;
                break;
              case 'video':
                typeCounts.video++;
                break;
              case 'document':
                typeCounts.document++;
                break;
              default:
                typeCounts.text++;
            }
          } else {
            typeCounts.text++;
          }
        });

        // Calcular distribuição de performance (simulado)
        const performance = {
          excellent: Math.floor(totalMessages * 0.3),
          good: Math.floor(totalMessages * 0.4),
          average: Math.floor(totalMessages * 0.2),
          poor: Math.floor(totalMessages * 0.1)
        };

        return {
          agentId: agent.id,
          agentName: agent.name,
          totalMessages,
          messagesReceived,
          messagesSent,
          averageResponseTime,
          uptime: Math.round(uptime * 10) / 10,
          satisfactionScore: Math.round(satisfactionScore * 10) / 10,
          resolutionRate: Math.round(resolutionRate * 10) / 10,
          activeConversations: activeConversationsCount,
          peakHours: hourCounts,
          messageTypes: typeCounts,
          performance
        };
      })
    );

    // Ordenar por total de mensagens (mais ativo primeiro)
    agentPerformances.sort((a, b) => b.totalMessages - a.totalMessages);

    return NextResponse.json({
      success: true,
      agents: agentPerformances,
      dateRange,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erro ao buscar performance dos agentes:', error);
    return NextResponse.json(
      { 
        error: 'Erro ao buscar performance dos agentes',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    );
  }
}
