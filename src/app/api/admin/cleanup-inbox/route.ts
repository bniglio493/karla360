import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { whatsappWebManager } from '@/lib/whatsapp-web/service';
import { BaileysManager } from '@/lib/whatsapp-web/baileys-service';
import * as fs from 'fs';
import * as path from 'path';

/**
 * API para limpar completamente o inbox e todas as conexões
 * 
 * Este endpoint:
 * 1. Desconecta todas as conexões WhatsApp/Instagram/etc
 * 2. Deleta todas as mensagens do inbox
 * 3. Deleta todas as conversas relacionadas
 * 4. Limpa sessões WhatsApp armazenadas
 * 5. Mantém estrutura do banco (tabelas, agentes, etc)
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient();
    const results = {
      messagesDeleted: 0,
      conversationsDeleted: 0,
      contactsDeleted: 0,
      leadsDeleted: 0,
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
      for (const instance of activeInstances) {
        try {
          await BaileysManager.removeInstance(instance.agentId);
          results.channelsDisconnected++;
          console.log(`✅ Baileys desconectado: ${instance.agentId}`);
        } catch (err) {
          results.errors.push(`Erro ao desconectar Baileys (${instance.agentId}): ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
        }
      }

      // Desconectar WhatsApp Web
      await whatsappWebManager.stopAll();
      console.log('✅ WhatsApp Web desconectado');
    } catch (err) {
      results.errors.push(`Erro ao desconectar serviços: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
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
      } else {
        console.log('✅ Canais desativados no banco');
      }
    } catch (err) {
      results.errors.push(`Erro ao atualizar canais: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    // ✅ 3. DELETAR TODAS AS MENSAGENS
    console.log('🗑️ Deletando mensagens...');
    try {
      const { error: messagesError, count } = await supabase
        .from('messages')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Deletar todas (usando uma condição que sempre retorna true)

      if (messagesError) {
        results.errors.push(`Erro ao deletar mensagens: ${messagesError.message}`);
      } else {
        // Usar RPC para contar mensagens deletadas
        const { data: countData } = await supabase.rpc('exec_sql', {
          sql_query: 'SELECT COUNT(*) as count FROM messages'
        }).catch(() => ({ data: null }));
        
        // Se não conseguir contar, pelo menos tentou deletar
        console.log('✅ Mensagens deletadas');
        results.messagesDeleted = -1; // Indica que deletou todas, mas não sabemos quantas eram
      }
    } catch (err) {
      // Tentar deletar usando SQL direto via RPC
      try {
        const { error: rpcError } = await supabase.rpc('exec_sql', {
          sql_query: 'DELETE FROM messages;'
        });
        if (rpcError) {
          results.errors.push(`Erro ao deletar mensagens (RPC): ${rpcError.message}`);
        } else {
          results.messagesDeleted = -1;
          console.log('✅ Mensagens deletadas via RPC');
        }
      } catch (rpcErr) {
        results.errors.push(`Erro ao deletar mensagens: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
      }
    }

    // ✅ 4. DELETAR TODAS AS CONVERSAS
    console.log('🗑️ Deletando conversas...');
    try {
      const { error: conversationsError } = await supabase
        .from('conversations')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');

      if (conversationsError) {
        results.errors.push(`Erro ao deletar conversas: ${conversationsError.message}`);
      } else {
        console.log('✅ Conversas deletadas');
        results.conversationsDeleted = -1;
      }
    } catch (err) {
      results.errors.push(`Erro ao deletar conversas: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    // ✅ 5. DELETAR CONTATOS CRIADOS PELO INBOX (opcional - manter contatos criados manualmente)
    // Vou deletar apenas contatos que têm mensagens relacionadas (que já foram deletadas)
    // Na verdade, melhor deixar os contatos, pois podem ser úteis

    // ✅ 6. DELETAR LEADS CRIADOS PELO INBOX (opcional)
    // Vou manter os leads também, pois podem ser úteis

    // ✅ 7. LIMPAR SESSÕES WHATSAPP ARMAZENADAS
    console.log('🧹 Limpando sessões WhatsApp...');
    try {
      const sessionPaths = [
        path.join(process.cwd(), 'baileys_session'),
        path.join(process.cwd(), 'whatsapp_sessions'),
        path.join(process.cwd(), '.wwebjs_auth'),
        path.join(process.cwd(), '.wwebjs_cache')
      ];

      for (const sessionPath of sessionPaths) {
        try {
          if (fs.existsSync(sessionPath)) {
            fs.rmSync(sessionPath, { recursive: true, force: true });
            results.sessionsCleared++;
            console.log(`✅ Sessão removida: ${sessionPath}`);
          }
        } catch (fsErr) {
          results.errors.push(`Erro ao limpar sessão ${sessionPath}: ${fsErr instanceof Error ? fsErr.message : 'Erro desconhecido'}`);
        }
      }
    } catch (err) {
      results.errors.push(`Erro ao limpar sessões: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    // ✅ 8. LIMPAR CACHE DO INBOX (se houver)
    console.log('🧹 Limpeza concluída!');

    return NextResponse.json({
      ok: true,
      message: 'Inbox e conexões limpos com sucesso',
      results: {
        ...results,
        summary: {
          messagesDeleted: results.messagesDeleted === -1 ? 'Todas' : results.messagesDeleted,
          conversationsDeleted: results.conversationsDeleted === -1 ? 'Todas' : results.conversationsDeleted,
          channelsDisconnected: results.channelsDisconnected,
          sessionsCleared: results.sessionsCleared
        }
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

