import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { whatsappWebManager } from '@/lib/whatsapp-web/service';
import { BaileysManager } from '@/lib/whatsapp-web/baileys-service';

/**
 * API AGRESSIVA para forçar desconexão de TODAS as conexões
 * 
 * Este endpoint:
 * 1. Mata processos ws-bot se estiver rodando
 * 2. Desconecta todas as instâncias WhatsApp Web
 * 3. Desconecta todas as instâncias Baileys
 * 4. Desativa TODOS os canais no banco (mesmo que is_active seja false)
 * 5. Força atualização de status
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient();
    const results = {
      processesKilled: 0,
      instancesDisconnected: 0,
      channelsDeactivated: 0,
      errors: [] as string[]
    };

    console.log('🔴 FORÇANDO DESCONEXÃO COMPLETA DE TUDO...');

    // ✅ 1. MATAR PROCESSOS ws-bot (se estiver rodando na porta 8080)
    try {
      const { exec } = require('child_process');
      const killWsBot = () => {
        return new Promise((resolve) => {
          exec('lsof -ti :8080 | xargs kill -9 2>/dev/null', (error: any) => {
            if (!error) {
              results.processesKilled++;
              console.log('✅ Processo ws-bot na porta 8080 foi terminado');
            }
            resolve(null);
          });
        });
      };
      await killWsBot();
    } catch (err) {
      results.errors.push(`Erro ao matar processos: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    // ✅ 2. DESCONECTAR TODAS AS INSTÂNCIAS WHATSAPP WEB
    try {
      await whatsappWebManager.stopAll();
      results.instancesDisconnected++;
      console.log('✅ Todas as instâncias WhatsApp Web desconectadas');
    } catch (err) {
      results.errors.push(`Erro ao desconectar WhatsApp Web: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    // ✅ 3. DESCONECTAR TODAS AS INSTÂNCIAS BAILEYS
    try {
      const activeInstances = BaileysManager.getActiveInstances();
      for (const instance of activeInstances) {
        try {
          await BaileysManager.removeInstance(instance.agentId);
          results.instancesDisconnected++;
        } catch (err) {
          results.errors.push(`Erro ao desconectar Baileys (${instance.agentId}): ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
        }
      }
      console.log('✅ Todas as instâncias Baileys desconectadas');
    } catch (err) {
      results.errors.push(`Erro ao desconectar Baileys: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    // ✅ 4. DESATIVAR TODOS OS CANAIS NO BANCO (FORÇAR is_active = false)
    try {
      // Desativar TODOS os canais, independente do estado atual
      const { error: channelsError } = await supabase
        .from('ai_agent_channels')
        .update({
          is_active: false,
          config: (raw: any) => {
            const current = raw.config || {};
            return {
              ...current,
              isConnected: false,
              disconnectedAt: new Date().toISOString(),
              reason: 'Force disconnect - System reset',
              forcedDisconnect: true
            };
          },
          updated_at: new Date().toISOString()
        })
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Atualizar todos

      if (channelsError) {
        results.errors.push(`Erro ao desativar canais: ${channelsError.message}`);
        console.error('❌ Erro ao desativar canais:', channelsError);
      } else {
        // Contar quantos canais foram atualizados
        const { count } = await supabase
          .from('ai_agent_channels')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', false);
        
        results.channelsDeactivated = count || 0;
        console.log(`✅ ${results.channelsDeactivated} canais desativados no banco`);
      }
    } catch (err) {
      results.errors.push(`Erro ao atualizar canais: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    // ✅ 5. VERIFICAR SE HÁ AGENTES ATIVOS E DESATIVAR SE HOUVER
    try {
      const { error: agentsError } = await supabase
        .from('ai_agents')
        .update({
          is_active: false,
          updated_at: new Date().toISOString()
        })
        .eq('is_active', true);

      if (agentsError) {
        console.warn('⚠️ Erro ao desativar agentes (não crítico):', agentsError);
      } else {
        console.log('✅ Todos os agentes foram desativados');
      }
    } catch (err) {
      console.warn('⚠️ Erro ao desativar agentes (não crítico):', err);
    }

    console.log('🔴 DESCONEXÃO FORÇADA CONCLUÍDA!');

    return NextResponse.json({
      ok: true,
      message: 'Desconexão forçada concluída. Todos os processos foram terminados e canais desativados.',
      results: {
        processesKilled: results.processesKilled,
        instancesDisconnected: results.instancesDisconnected,
        channelsDeactivated: results.channelsDeactivated,
        errors: results.errors.length > 0 ? results.errors : undefined
      }
    });

  } catch (error) {
    console.error('❌ Erro crítico na desconexão forçada:', error);
    return NextResponse.json({
      ok: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

