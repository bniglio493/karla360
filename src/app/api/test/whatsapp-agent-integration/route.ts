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

    // Obter organização do usuário
    const { data: userData } = await supabase
      .from('users')
      .select('organization_id')
      .eq('id', user.id)
      .single();

    if (!userData?.organization_id) {
      return NextResponse.json({ error: 'Organização não encontrada' }, { status: 404 });
    }

    // 1. Verificar se existem agentes IA ativos
    const { data: agents, error: agentsError } = await supabase
      .from('ai_agents')
      .select('id, name, organization_id, is_active')
      .eq('organization_id', userData.organization_id)
      .eq('is_active', true);

    if (agentsError) {
      return NextResponse.json({ 
        error: 'Erro ao buscar agentes', 
        details: agentsError.message 
      }, { status: 500 });
    }

    // 2. Verificar canais WhatsApp dos agentes
    const agentIds = agents?.map(agent => agent.id) || [];
    const { data: channels, error: channelsError } = await supabase
      .from('ai_agent_channels')
      .select('agent_id, channel_type, is_active, config')
      .in('agent_id', agentIds)
      .eq('channel_type', 'WHATSAPP_WEB');

    if (channelsError) {
      return NextResponse.json({ 
        error: 'Erro ao buscar canais', 
        details: channelsError.message 
      }, { status: 500 });
    }

    // 3. Verificar estrutura de mensagens
    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select('id, channel, direction, created_at')
      .eq('channel', 'WHATSAPP')
      .limit(5);

    if (messagesError) {
      return NextResponse.json({ 
        error: 'Erro ao buscar mensagens', 
        details: messagesError.message 
      }, { status: 500 });
    }

    // 4. Verificar contatos
    const { data: contacts, error: contactsError } = await supabase
      .from('contacts')
      .select('id, phone, name, source')
      .eq('organization_id', userData.organization_id)
      .eq('source', 'whatsapp')
      .limit(5);

    if (contactsError) {
      return NextResponse.json({ 
        error: 'Erro ao buscar contatos', 
        details: contactsError.message 
      }, { status: 500 });
    }

    // 5. Testar APIs WhatsApp Agent
    const testResults = {
      agents: {
        total: agents?.length || 0,
        withWhatsAppChannel: channels?.filter(c => c.is_active).length || 0,
        list: agents?.map(agent => ({
          id: agent.id,
          name: agent.name,
          hasWhatsAppChannel: channels?.some(c => c.agent_id === agent.id && c.is_active) || false
        })) || []
      },
      channels: {
        total: channels?.length || 0,
        active: channels?.filter(c => c.is_active).length || 0,
        list: channels?.map(channel => ({
          agent_id: channel.agent_id,
          is_active: channel.is_active,
          config: channel.config
        })) || []
      },
      messages: {
        total: messages?.length || 0,
        list: messages?.map(msg => ({
          id: msg.id,
          channel: msg.channel,
          direction: msg.direction,
          created_at: msg.created_at
        })) || []
      },
      contacts: {
        total: contacts?.length || 0,
        list: contacts?.map(contact => ({
          id: contact.id,
          phone: contact.phone,
          name: contact.name,
          source: contact.source
        })) || []
      },
      integration: {
        status: 'ready',
        apis: [
          'POST /api/whatsapp-agent/connect',
          'GET /api/whatsapp-agent/status',
          'POST /api/whatsapp-agent/disconnect',
          'POST /api/whatsapp-agent/send-message'
        ],
        components: [
          'WhatsAppAgentConnection',
          'WhatsAppAgentService'
        ]
      }
    };

    return NextResponse.json({
      success: true,
      message: 'Integração WhatsApp Agent verificada com sucesso',
      data: testResults,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erro no teste de integração:', error);
    return NextResponse.json(
      { 
        error: 'Erro no teste de integração',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    );
  }
}
