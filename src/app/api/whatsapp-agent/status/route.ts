import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { getWhatsAppAgentStatus } from '@/services/whatsapp/WhatsAppAgentService';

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

    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get('agentId');

    if (!agentId) {
      return NextResponse.json({ error: 'agentId é obrigatório' }, { status: 400 });
    }

    // Verificar se agente pertence à organização
    const { data: agent, error: agentError } = await supabase
      .from('ai_agents')
      .select('id, name, organization_id')
      .eq('id', agentId)
      .eq('organization_id', userData.organization_id)
      .single();

    if (agentError || !agent) {
      return NextResponse.json({ error: 'Agente não encontrado' }, { status: 404 });
    }

    // Obter status do agente WhatsApp
    const status = getWhatsAppAgentStatus(userData.organization_id, agentId);

    if (!status) {
      return NextResponse.json({
        agent: {
          id: agent.id,
          name: agent.name
        },
        status: {
          isConnected: false,
          connectionState: 'disconnected',
          message: 'Agente não está conectado ao WhatsApp'
        }
      });
    }

    return NextResponse.json({
      agent: {
        id: agent.id,
        name: agent.name
      },
      status
    });

  } catch (error) {
    console.error('Erro ao obter status do agente WhatsApp:', error);
    return NextResponse.json(
      { error: 'Erro ao obter status do agente' },
      { status: 500 }
    );
  }
}
