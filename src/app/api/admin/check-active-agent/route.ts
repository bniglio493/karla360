import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

/**
 * API para verificar se há agente ativo
 * Usado pelo ws-bot antes de enviar mensagens para o inbox
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient();
    
    const { data: agentCheck, error: agentCheckError } = await supabase
      .from('ai_agent_channels')
      .select(`
        agent_id,
        is_active,
        ai_agents!inner(
          id,
          is_active
        )
      `)
      .eq('channel_type', 'WHATSAPP_WEB' as any)
      .eq('is_active', true)
      .eq('ai_agents.is_active', true)
      .limit(1)
      .maybeSingle();

    const hasActiveAgent = !agentCheckError && agentCheck && agentCheck.ai_agents;

    return NextResponse.json({
      ok: true,
      hasActiveAgent: !!hasActiveAgent,
      agentId: agentCheck?.agent_id || null
    });

  } catch (error) {
    console.error('❌ Erro ao verificar agente:', error);
    return NextResponse.json({
      ok: false,
      hasActiveAgent: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

