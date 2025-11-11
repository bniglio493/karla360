import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { whatsappWebManager } from '@/lib/whatsapp-web/service';
import { BaileysManager } from '@/lib/whatsapp-web/baileys-service';

/**
 * API para desconectar canais de agentes específicos
 * 
 * Este endpoint:
 * 1. Verifica canais com agentes inativos ou deletados
 * 2. Desconecta apenas os canais cujos agentes não estão mais ativos
 * 3. Atualiza o status no banco de dados
 * 4. Força desconexão física das conexões ativas
 * 
 * NOTA: Desconecta apenas canais de agentes específicos que foram deletados/desativados,
 * não todos os canais do sistema.
 */
export async function POST(request: NextRequest) {
  try {
    console.log('📥 [Disconnect] API chamada - disconnect-channels-without-agent')
    const supabase = createServiceClient();
    
    // ✅ 1. Buscar canais que estão ativos mas cujos agentes estão inativos ou deletados
    // Primeiro, buscar todos os canais ativos
    const { data: activeChannels, error: channelsError } = await supabase
      .from('ai_agent_channels')
      .select(`
        id,
        agent_id,
        channel_type,
        is_active
      `)
      .eq('is_active', true);

    if (channelsError) {
      console.error('❌ [Disconnect] Erro ao buscar canais ativos:', channelsError);
      return NextResponse.json({
        ok: false,
        error: 'Erro ao buscar canais ativos',
        details: channelsError.message
      }, { status: 500 });
    }

    if (!activeChannels || activeChannels.length === 0) {
      console.log('✅ [Disconnect] Nenhum canal ativo encontrado.');
      return NextResponse.json({
        ok: true,
        message: 'Nenhum canal ativo encontrado.',
        hasActiveAgents: true,
        disconnectedCount: 0
      });
    }

    // Buscar agentes para cada canal
    const agentIds = [...new Set(activeChannels.map(c => c.agent_id).filter(Boolean))]
    
    let agents: any[] = []
    if (agentIds.length > 0) {
      const { data: agentsData, error: agentsError } = await supabase
        .from('ai_agents')
        .select('id, name, is_active')
        .in('id', agentIds);

      if (agentsError) {
        console.error('❌ [Disconnect] Erro ao buscar agentes:', agentsError);
        return NextResponse.json({
          ok: false,
          error: 'Erro ao buscar agentes',
          details: agentsError.message
        }, { status: 500 });
      }
      
      agents = agentsData || []
    } else {
      // Se não há agentIds, todos os canais estão sem agente (devem ser desconectados)
      console.log('⚠️ [Disconnect] Nenhum agent_id encontrado nos canais. Todos os canais serão desconectados.')
    }

    // Filtrar canais cujos agentes estão inativos ou não existem
    const activeAgentIds = new Set(agents.filter(a => a.is_active).map(a => a.id))
    const channelsWithInactiveAgents = activeChannels.filter(channel => {
      if (!channel.agent_id) return true; // Canal sem agente
      return !activeAgentIds.has(channel.agent_id); // Agente inativo ou não encontrado
    })

    // ✅ 2. Se não houver canais com agentes inativos, não fazer nada
    if (!channelsWithInactiveAgents || channelsWithInactiveAgents.length === 0) {
      console.log('✅ Todos os canais ativos têm agentes ativos. Nenhuma ação necessária.');
      return NextResponse.json({
        ok: true,
        message: 'Todos os canais ativos têm agentes ativos.',
        hasActiveAgents: true,
        disconnectedCount: 0
      });
    }

    // ✅ 3. Desconectar apenas os canais cujos agentes estão inativos/deletados
    console.log(`⚠️ Encontrados ${channelsWithInactiveAgents.length} canais com agentes inativos. Desconectando...`);

    let disconnectedCount = 0;
    const errors: string[] = [];
    const agentIdsToDisconnect = new Set(channelsWithInactiveAgents.map(c => c.agent_id));

    // ✅ 3.1. Desconectar canais Baileys dos agentes inativos
    try {
      const activeInstances = BaileysManager.getActiveInstances();
      console.log(`🔌 Verificando ${activeInstances.length} instâncias Baileys...`);
      
      for (const instance of activeInstances) {
        // Desconectar apenas se o agente estiver na lista de agentes inativos
        if (agentIdsToDisconnect.has(instance.agentId)) {
          try {
            await BaileysManager.removeInstance(instance.agentId);
            disconnectedCount++;
            console.log(`✅ Baileys desconectado para agente inativo: ${instance.agentId}`);
          } catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
            errors.push(`Erro ao desconectar Baileys (${instance.agentId}): ${errorMsg}`);
            console.error(`❌ Erro ao desconectar Baileys:`, err);
          }
        }
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro ao desconectar Baileys';
      errors.push(errorMsg);
      console.error('❌ Erro ao desconectar instâncias Baileys:', err);
    }

    // ✅ 3.2. Desconectar canais WhatsApp Web dos agentes inativos
    // NOTA: O WhatsAppWebManager não tem método para desconectar por agentId específico
    // Por enquanto, vamos apenas atualizar o banco de dados
    // A desconexão física será feita quando o agente tentar usar o canal

    // ✅ 3.3. Atualizar status no banco de dados (marcar apenas canais de agentes inativos como desconectados)
    try {
      const channelIdsToDisconnect = channelsWithInactiveAgents.map(c => c.id);
      
      // Buscar canais atuais para atualizar config corretamente
      const { data: currentChannels, error: fetchError } = await supabase
        .from('ai_agent_channels')
        .select('id, config')
        .in('id', channelIdsToDisconnect);

      if (fetchError) {
        errors.push(`Erro ao buscar canais: ${fetchError.message}`);
        console.error('❌ Erro ao buscar canais:', fetchError);
      } else if (currentChannels) {
        // Atualizar cada canal com seu config atualizado
        for (const channel of currentChannels) {
          const currentConfig = channel.config || {};
          const updatedConfig = {
            ...currentConfig,
            isConnected: false,
            disconnectedAt: new Date().toISOString(),
            reason: 'Agent inactive or deleted'
          };

          const { error: updateError } = await supabase
            .from('ai_agent_channels')
            .update({
              is_active: false,
              config: updatedConfig,
              updated_at: new Date().toISOString()
            })
            .eq('id', channel.id);

          if (updateError) {
            errors.push(`Erro ao atualizar canal ${channel.id}: ${updateError.message}`);
            console.error(`❌ Erro ao atualizar canal ${channel.id}:`, updateError);
          } else {
            disconnectedCount++;
          }
        }
        
        console.log(`✅ Status atualizado no banco de dados para ${disconnectedCount} canais`);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro ao atualizar banco';
      errors.push(errorMsg);
      console.error('❌ Erro ao atualizar banco:', err);
    }

    console.log(`✅ Desconexão concluída. ${disconnectedCount} canais desconectados.`);

    return NextResponse.json({
      ok: true,
      message: `Canais de agentes inativos/deletados foram desconectados`,
      hasActiveAgents: true, // Pode haver outros agentes ativos
      disconnectedCount,
      disconnectedAgents: Array.from(agentIdsToDisconnect),
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error) {
    console.error('❌ Erro crítico na desconexão:', error);
    return NextResponse.json({
      ok: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

