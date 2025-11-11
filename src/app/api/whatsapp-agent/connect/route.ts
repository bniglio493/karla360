import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { connectWhatsAppAgent, WhatsAppAgentConfig } from '@/services/whatsapp/WhatsAppAgentService';

export async function POST(request: NextRequest) {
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

    const { agentId } = await request.json();

    if (!agentId) {
      return NextResponse.json({ error: 'agentId é obrigatório' }, { status: 400 });
    }

    // Verificar se agente existe e pertence à organização
    const { data: agent, error: agentError } = await supabase
      .from('ai_agents')
      .select('id, name, organization_id')
      .eq('id', agentId)
      .eq('organization_id', userData.organization_id)
      .eq('is_active', true)
      .single();

    if (agentError || !agent) {
      return NextResponse.json({ error: 'Agente não encontrado' }, { status: 404 });
    }

    // Verificar se agente tem canal WhatsApp ativo
    const { data: channel, error: channelError } = await supabase
      .from('ai_agent_channels')
      .select('id, is_active')
      .eq('agent_id', agentId)
      .eq('channel_type', 'WHATSAPP_WEB')
      .eq('is_active', true)
      .single();

    if (channelError || !channel) {
      return NextResponse.json({ 
        error: 'Agente não possui canal WhatsApp ativo. Ative o canal primeiro.' 
      }, { status: 400 });
    }

    // Conectar agente ao WhatsApp
    const config: WhatsAppAgentConfig = {
      agentId,
      organizationId: userData.organization_id,
      sessionFolder: `./baileys_sessions/${agentId}`,
      autoReconnect: true,
      maxRetries: 3
    };

    const whatsappService = await connectWhatsAppAgent(config);
    const status = whatsappService.getStatus();

    return NextResponse.json({
      success: true,
      agent: {
        id: agent.id,
        name: agent.name
      },
      status
    });

  } catch (error) {
    console.error('Erro ao conectar agente WhatsApp:', error);
    return NextResponse.json(
      { error: 'Erro ao conectar agente WhatsApp' },
      { status: 500 }
    );
  }
}
