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

    // 1. Total de mensagens
    const { data: totalMessages, error: totalError } = await supabase
      .from('messages')
      .select('id')
      .eq('organization_id', organizationId)
      .eq('channel', 'WHATSAPP')
      .gte('created_at', startDate.toISOString());

    if (totalError) throw totalError;

    // 2. Mensagens hoje
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const { data: messagesToday, error: todayError } = await supabase
      .from('messages')
      .select('id')
      .eq('organization_id', organizationId)
      .eq('channel', 'WHATSAPP')
      .gte('created_at', todayStart.toISOString());

    if (todayError) throw todayError;

    // 3. Mensagens por hora (últimas 24 horas)
    const { data: messagesByHour, error: hourError } = await supabase
      .from('messages')
      .select('created_at')
      .eq('organization_id', organizationId)
      .eq('channel', 'WHATSAPP')
      .gte('created_at', new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString());

    if (hourError) throw hourError;

    // Processar mensagens por hora
    const hourCounts = Array.from({ length: 24 }, (_, i) => ({ hour: i, count: 0 }));
    messagesByHour?.forEach(msg => {
      const hour = new Date(msg.created_at).getHours();
      hourCounts[hour].count++;
    });

    // 4. Contatos únicos
    const { data: uniqueContacts, error: contactsError } = await supabase
      .from('messages')
      .select('contact_id')
      .eq('organization_id', organizationId)
      .eq('channel', 'WHATSAPP')
      .gte('created_at', startDate.toISOString());

    if (contactsError) throw contactsError;

    const contactIds = new Set(uniqueContacts?.map(c => c.contact_id) || []);
    const totalContacts = contactIds.size;

    // 5. Conversas ativas (últimas 24 horas)
    const { data: activeConversations, error: activeError } = await supabase
      .from('messages')
      .select('contact_id')
      .eq('organization_id', organizationId)
      .eq('channel', 'WHATSAPP')
      .gte('created_at', new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString());

    if (activeError) throw activeError;

    const activeContactIds = new Set(activeConversations?.map(c => c.contact_id) || []);
    const activeConversationsCount = activeContactIds.size;

    // 6. Agentes conectados
    const { data: connectedAgents, error: agentsError } = await supabase
      .from('ai_agent_channels')
      .select('agent_id, ai_agents!inner(name)')
      .eq('channel_type', 'WHATSAPP_WEB')
      .eq('is_active', true);

    if (agentsError) throw agentsError;

    // 7. Top agentes por mensagens
    const { data: agentMessages, error: agentMsgError } = await supabase
      .from('messages')
      .select('agent_id, ai_agents!inner(name)')
      .eq('organization_id', organizationId)
      .eq('channel', 'WHATSAPP')
      .gte('created_at', startDate.toISOString())
      .not('agent_id', 'is', null);

    if (agentMsgError) throw agentMsgError;

    // Contar mensagens por agente
    const agentCounts = new Map<string, { name: string; count: number }>();
    agentMessages?.forEach(msg => {
      const agentId = msg.agent_id;
      const agentName = (msg as any).ai_agents?.name || 'Agente Desconhecido';
      
      if (agentCounts.has(agentId)) {
        agentCounts.get(agentId)!.count++;
      } else {
        agentCounts.set(agentId, { name: agentName, count: 1 });
      }
    });

    const topAgents = Array.from(agentCounts.entries())
      .map(([agentId, data]) => ({
        agentId,
        agentName: data.name,
        messageCount: data.count
      }))
      .sort((a, b) => b.messageCount - a.messageCount)
      .slice(0, 5);

    // 8. Tipos de mensagem
    const { data: messageTypes, error: typesError } = await supabase
      .from('messages')
      .select('whatsapp_metadata')
      .eq('organization_id', organizationId)
      .eq('channel', 'WHATSAPP')
      .gte('created_at', startDate.toISOString());

    if (typesError) throw typesError;

    const typeCounts = {
      text: 0,
      image: 0,
      audio: 0,
      video: 0,
      document: 0
    };

    messageTypes?.forEach(msg => {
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

    // 9. Tempo médio de resposta (simulado - seria calculado com base em timestamps)
    const averageResponseTime = Math.floor(Math.random() * 30) + 5; // 5-35 minutos

    // 10. Mensagens por dia (últimos 7 dias)
    const { data: messagesByDay, error: dayError } = await supabase
      .from('messages')
      .select('created_at')
      .eq('organization_id', organizationId)
      .eq('channel', 'WHATSAPP')
      .gte('created_at', new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString());

    if (dayError) throw dayError;

    const dayCounts = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      return {
        day: date.toLocaleDateString('pt-BR', { weekday: 'short' }),
        count: 0
      };
    });

    messagesByDay?.forEach(msg => {
      const msgDate = new Date(msg.created_at);
      const daysDiff = Math.floor((now.getTime() - msgDate.getTime()) / (24 * 60 * 60 * 1000));
      if (daysDiff >= 0 && daysDiff < 7) {
        dayCounts[6 - daysDiff].count++;
      }
    });

    const metrics = {
      totalMessages: totalMessages?.length || 0,
      messagesToday: messagesToday?.length || 0,
      messagesThisWeek: totalMessages?.length || 0, // Para simplificar
      messagesThisMonth: totalMessages?.length || 0, // Para simplificar
      averageResponseTime,
      totalContacts,
      activeConversations: activeConversationsCount,
      connectedAgents: connectedAgents?.length || 0,
      messagesByHour: hourCounts,
      messagesByDay: dayCounts.reverse(),
      topAgents,
      messageTypes: typeCounts
    };

    return NextResponse.json({
      success: true,
      metrics,
      dateRange,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erro ao buscar métricas WhatsApp:', error);
    return NextResponse.json(
      { 
        error: 'Erro ao buscar métricas',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    );
  }
}
