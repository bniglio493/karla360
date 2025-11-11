import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { whatsappWebManager } from '@/lib/whatsapp-web/service';
import { BaileysManager } from '@/lib/whatsapp-web/baileys-service';

/**
 * API SIMPLES para limpar inbox e conexões
 * Usa SQL direto via Supabase para garantir que tudo seja deletado
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient();
    const results = {
      messagesDeleted: 0,
      conversationsDeleted: 0,
      channelsDisconnected: 0,
      sessionsCleared: 0,
      errors: [] as string[]
    };

    console.log('🧹 Iniciando limpeza completa do inbox...');

    // ✅ 1. DESCONECTAR TODAS AS CONEXÕES
    console.log('🔌 Desconectando todas as conexões...');
    
    try {
      // Desconectar Baileys
      const activeInstances = BaileysManager.getActiveInstances();
      console.log(`📊 Instâncias Baileys encontradas: ${activeInstances.length}`);
      
      for (const instance of activeInstances) {
        try {
          await BaileysManager.removeInstance(instance.agentId);
          results.channelsDisconnected++;
          console.log(`✅ Baileys desconectado: ${instance.agentId}`);
        } catch (err) {
          const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
          results.errors.push(`Erro ao desconectar Baileys (${instance.agentId}): ${errorMsg}`);
          console.error(`❌ Erro ao desconectar Baileys:`, err);
        }
      }

      // Desconectar WhatsApp Web
      await whatsappWebManager.stopAll();
      console.log('✅ WhatsApp Web desconectado');
      results.channelsDisconnected++;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      results.errors.push(`Erro ao desconectar serviços: ${errorMsg}`);
      console.error('❌ Erro ao desconectar serviços:', err);
    }

    // ✅ 2. DESATIVAR TODOS OS CANAIS NO BANCO
    try {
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
              reason: 'Cleanup - System reset'
            };
          },
          updated_at: new Date().toISOString()
        })
        .eq('is_active', true);

      if (channelsError) {
        results.errors.push(`Erro ao desativar canais: ${channelsError.message}`);
        console.error('❌ Erro ao desativar canais:', channelsError);
      } else {
        console.log('✅ Canais desativados no banco');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      results.errors.push(`Erro ao atualizar canais: ${errorMsg}`);
      console.error('❌ Erro ao atualizar canais:', err);
    }

    // ✅ 3. DELETAR TODAS AS MENSAGENS (usando SQL direto)
    console.log('🗑️ Deletando mensagens...');
    try {
      // Usar service role para ter permissão total
      const { error: deleteError } = await supabase
        .from('messages')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Condição que sempre retorna true

      if (deleteError) {
        console.error('❌ Erro ao deletar mensagens:', deleteError);
        results.errors.push(`Erro ao deletar mensagens: ${deleteError.message}`);
      } else {
        results.messagesDeleted = -1; // Indica que deletou todas
        console.log('✅ Mensagens deletadas');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      results.errors.push(`Erro ao deletar mensagens: ${errorMsg}`);
      console.error('❌ Erro ao deletar mensagens:', err);
    }

    // ✅ 4. DELETAR TODAS AS CONVERSAS
    console.log('🗑️ Deletando conversas...');
    try {
      const { error: conversationsError } = await supabase
        .from('conversations')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');

      if (conversationsError) {
        console.error('❌ Erro ao deletar conversas:', conversationsError);
        results.errors.push(`Erro ao deletar conversas: ${conversationsError.message}`);
      } else {
        results.conversationsDeleted = -1;
        console.log('✅ Conversas deletadas');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      results.errors.push(`Erro ao deletar conversas: ${errorMsg}`);
      console.error('❌ Erro ao deletar conversas:', err);
    }

    console.log('✅ Limpeza concluída!');

    return NextResponse.json({
      ok: true,
      message: 'Inbox e conexões limpos com sucesso',
      results: {
        messagesDeleted: results.messagesDeleted === -1 ? 'Todas' : results.messagesDeleted,
        conversationsDeleted: results.conversationsDeleted === -1 ? 'Todas' : results.conversationsDeleted,
        channelsDisconnected: results.channelsDisconnected,
        sessionsCleared: results.sessionsCleared,
        errors: results.errors.length > 0 ? results.errors : undefined
      }
    });

  } catch (error) {
    console.error('❌ Erro crítico na limpeza:', error);
    return NextResponse.json({
      ok: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

