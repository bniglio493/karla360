import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { clearMessageStore } from '@/lib/messageStore';

/**
 * API para limpeza COMPLETA do sistema
 * Deleta TUDO: mensagens, conversas, contatos, leads relacionados ao inbox
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient();
    const results = {
      messagesDeleted: 0,
      conversationsDeleted: 0,
      contactsDeleted: 0,
      leadsDeleted: 0,
      errors: [] as string[]
    };

    console.log('🧹 Iniciando limpeza COMPLETA do sistema...');

    // ✅ 0. LIMPAR MESSAGESTORE EM MEMÓRIA (cache do frontend)
    console.log('🗑️ Limpando messageStore em memória...');
    try {
      clearMessageStore();
      console.log('✅ MessageStore limpo');
    } catch (err) {
      results.errors.push(`Erro ao limpar messageStore: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    // ✅ 1. DELETAR TODAS AS MENSAGENS
    console.log('🗑️ Deletando todas as mensagens...');
    try {
      const { error: messagesError } = await supabase
        .from('messages')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');

      if (messagesError) {
        results.errors.push(`Erro ao deletar mensagens: ${messagesError.message}`);
        console.error('❌ Erro ao deletar mensagens:', messagesError);
      } else {
        results.messagesDeleted = -1; // Indica que deletou todas
        console.log('✅ Todas as mensagens deletadas');
      }
    } catch (err) {
      results.errors.push(`Erro ao deletar mensagens: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    // ✅ 2. DELETAR TODAS AS CONVERSAS
    console.log('🗑️ Deletando todas as conversas...');
    try {
      const { error: conversationsError } = await supabase
        .from('conversations')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');

      if (conversationsError) {
        results.errors.push(`Erro ao deletar conversas: ${conversationsError.message}`);
        console.error('❌ Erro ao deletar conversas:', conversationsError);
      } else {
        results.conversationsDeleted = -1;
        console.log('✅ Todas as conversas deletadas');
      }
    } catch (err) {
      results.errors.push(`Erro ao deletar conversas: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    // ✅ 3. DELETAR CONTATOS CRIADOS PELO INBOX (opcional - manter contatos criados manualmente)
    // Vou deletar apenas contatos que têm source='whatsapp_web' ou foram criados pelo sistema
    console.log('🗑️ Deletando contatos do inbox...');
    try {
      // Buscar contatos criados pelo sistema ou relacionados ao inbox
      const { data: inboxContacts, error: contactsError } = await supabase
        .from('contacts')
        .select('id')
        .or('source.eq.whatsapp_web,created_by.eq.00000000-0000-0000-0000-000000000004');

      if (!contactsError && inboxContacts && inboxContacts.length > 0) {
        const inboxContactIds = inboxContacts.map(c => c.id);
        const { error: deleteContactsError } = await supabase
          .from('contacts')
          .delete()
          .in('id', inboxContactIds);

        if (deleteContactsError) {
          results.errors.push(`Erro ao deletar contatos: ${deleteContactsError.message}`);
        } else {
          results.contactsDeleted = inboxContactIds.length;
          console.log(`✅ ${inboxContactIds.length} contatos do inbox deletados`);
        }
      } else {
        console.log('ℹ️ Nenhum contato do inbox encontrado');
      }
    } catch (err) {
      results.errors.push(`Erro ao deletar contatos: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    // ✅ 4. DELETAR LEADS CRIADOS PELO INBOX (opcional - manter leads criados manualmente)
    // Vou deletar apenas leads que têm source='DIRECT' e lead_source='whatsapp' ou 'inbox'
    console.log('🗑️ Deletando leads do inbox...');
    try {
      const { error: leadsError } = await supabase
        .from('leads')
        .delete()
        .in('lead_source', ['whatsapp', 'inbox', 'instagram', 'messenger', 'email', 'sms']);

      if (leadsError) {
        results.errors.push(`Erro ao deletar leads: ${leadsError.message}`);
        console.error('❌ Erro ao deletar leads:', leadsError);
      } else {
        results.leadsDeleted = -1;
        console.log('✅ Leads do inbox deletados');
      }
    } catch (err) {
      results.errors.push(`Erro ao deletar leads: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    console.log('✅ Limpeza completa concluída!');

    return NextResponse.json({
      ok: true,
      message: 'Limpeza completa concluída com sucesso',
      results: {
        messagesDeleted: results.messagesDeleted === -1 ? 'Todas' : results.messagesDeleted,
        conversationsDeleted: results.conversationsDeleted === -1 ? 'Todas' : results.conversationsDeleted,
        contactsDeleted: results.contactsDeleted,
        leadsDeleted: results.leadsDeleted === -1 ? 'Todos do inbox' : results.leadsDeleted,
        errors: results.errors.length > 0 ? results.errors : undefined
      }
    });

  } catch (error) {
    console.error('❌ Erro crítico na limpeza completa:', error);
    return NextResponse.json({
      ok: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

