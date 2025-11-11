import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { whatsappAgentManager, WhatsAppMessagePayload } from '@/services/whatsapp/WhatsAppAgentService';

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

    const { agentId, to, text, leadId, metadata } = await request.json();

    if (!agentId || !to || !text) {
      return NextResponse.json({ 
        error: 'agentId, to e text são obrigatórios' 
      }, { status: 400 });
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

    // Obter instância do agente
    const whatsappService = await whatsappAgentManager.getInstance({
      agentId,
      organizationId: userData.organization_id
    });

    // Verificar se está conectado
    const status = whatsappService.getStatus();
    if (!status.isConnected) {
      return NextResponse.json({ 
        error: 'Agente não está conectado ao WhatsApp' 
      }, { status: 400 });
    }

    // Enviar mensagem
    const messagePayload: WhatsAppMessagePayload = {
      to,
      text,
      agentId,
      leadId,
      metadata
    };

    await whatsappService.sendMessage(messagePayload);

    return NextResponse.json({
      success: true,
      message: 'Mensagem enviada com sucesso'
    });

  } catch (error) {
    console.error('Erro ao enviar mensagem WhatsApp:', error);
    return NextResponse.json(
      { error: 'Erro ao enviar mensagem' },
      { status: 500 }
    );
  }
}
