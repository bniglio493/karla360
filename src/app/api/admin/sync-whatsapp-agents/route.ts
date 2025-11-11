import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

/**
 * API para sincronizar agentes IA com sessões WhatsApp Web existentes
 * 
 * Este endpoint:
 * 1. Verifica se há sessões WhatsApp Web ativas (pasta baileys_session)
 * 2. Verifica se os agentes correspondentes existem no banco
 * 3. Se não existem, cria agentes e canais automaticamente
 * 4. Se existem mas não têm canal, cria canal WhatsApp Web
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient();
    
    // IDs padrão
    const defaultOrgId = '00000000-0000-0000-0000-000000000001';
    const systemUserId = '00000000-0000-0000-0000-000000000004';
    
    const results = {
      agentsCreated: 0,
      channelsCreated: 0,
      agentsSynced: 0,
      errors: [] as string[]
    };

    // ✅ 1. Verificar se organização padrão existe
    const { data: org, error: orgError } = await supabase
      .from('organizations')
      .select('id')
      .eq('id', defaultOrgId)
      .maybeSingle();

    if (orgError) {
      results.errors.push(`Erro ao verificar organização: ${orgError.message}`);
    }

    if (!org) {
      // Criar organização padrão
      const { error: createOrgError } = await supabase
        .from('organizations')
        .insert({
          id: defaultOrgId,
          name: 'Organização Padrão',
          slug: 'default',
          created_by: systemUserId,
          updated_by: systemUserId
        });

      if (createOrgError) {
        results.errors.push(`Erro ao criar organização: ${createOrgError.message}`);
      } else {
        results.agentsSynced++;
      }
    }

    // ✅ 2. Buscar TODOS os agentes ativos (não apenas da organização padrão)
    // A sincronização deve funcionar para agentes de qualquer organização
    const { data: existingAgents, error: agentsError } = await supabase
      .from('ai_agents')
      .select('id, name, organization_id')
      .eq('is_active', true);

    if (agentsError) {
      results.errors.push(`Erro ao buscar agentes: ${agentsError.message}`);
      return NextResponse.json({ ok: false, results, error: agentsError.message }, { status: 500 });
    }

    // ✅ 3. Verificar canais WhatsApp Web existentes
    const { data: existingChannels, error: channelsError } = await supabase
      .from('ai_agent_channels')
      .select('agent_id, channel_type, is_active')
      .eq('channel_type', 'WHATSAPP_WEB')
      .eq('is_active', true);

    if (channelsError) {
      results.errors.push(`Erro ao buscar canais: ${channelsError.message}`);
    }

    const agentsWithChannels = new Set(
      existingChannels?.map(c => c.agent_id) || []
    );

    // ✅ 4. NÃO criar agente padrão automaticamente
    // O usuário deve criar agentes manualmente através da interface
    // Esta API apenas sincroniza canais para agentes existentes
    if (!existingAgents || existingAgents.length === 0) {
      // Não criar agente automaticamente - deixar o usuário criar
      console.log('ℹ️ Nenhum agente encontrado. Use a interface para criar um agente.');
      return NextResponse.json({
        ok: true,
        message: 'Nenhum agente encontrado. Crie um agente através da interface.',
        results: {
          ...results,
          agentsCreated: 0,
          channelsCreated: 0
        }
      });
    } else {
      // ✅ 5. Para cada agente existente, verificar se tem canal WhatsApp Web
      for (const agent of existingAgents) {
        if (!agentsWithChannels.has(agent.id)) {
          const { error: createChannelError } = await supabase
            .from('ai_agent_channels')
            .insert({
              agent_id: agent.id,
              channel_type: 'WHATSAPP_WEB',
              is_active: true,
              config: {
                sessionName: `baileys-agent-${agent.id}`,
                isConnected: false,
                lastUpdated: new Date().toISOString()
              },
              created_by: systemUserId,
              updated_by: systemUserId
            });

          if (createChannelError) {
            results.errors.push(`Erro ao criar canal para agente ${agent.id}: ${createChannelError.message}`);
          } else {
            results.channelsCreated++;
          }
        }
      }
    }

    return NextResponse.json({
      ok: true,
      message: 'Sincronização concluída',
      results
    });

  } catch (error) {
    console.error('❌ Erro na sincronização:', error);
    return NextResponse.json({
      ok: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

