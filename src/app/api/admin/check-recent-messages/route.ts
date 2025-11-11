import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

/**
 * API para verificar TODAS as mensagens recentes (não apenas INBOUND)
 * Útil para diagnosticar se mensagens estão sendo inseridas
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient();
    
    const results: any = {
      allRecentMessages: [],
      inboundMessages: [],
      outboundMessages: [],
      messagesWithoutContact: [],
      errors: []
    };

    // 1. Buscar TODAS as mensagens recentes (últimas 20)
    try {
      const { data: allMessages, error: msgError } = await supabase
        .from('messages')
        .select(`
          id,
          contact_id,
          direction,
          channel,
          content,
          created_at,
          organization_id,
          external_id,
          thread_id,
          contacts(
            id,
            name,
            phone,
            email,
            organization_id
          )
        `)
        .order('created_at', { ascending: false })
        .limit(20);

      if (allMessages) {
        results.allRecentMessages = allMessages;
        
        // Separar por direction
        results.inboundMessages = allMessages.filter(m => m.direction === 'INBOUND');
        results.outboundMessages = allMessages.filter(m => m.direction === 'OUTBOUND');
        
        // Verificar mensagens sem contato
        for (const msg of allMessages) {
          if (!msg.contacts) {
            results.messagesWithoutContact.push({
              messageId: msg.id,
              contactId: msg.contact_id,
              direction: msg.direction,
              channel: msg.channel,
              createdAt: msg.created_at
            });
          }
          
          // Para mensagens INBOUND, verificar se tem lead
          if (msg.direction === 'INBOUND' && msg.contacts) {
            const contact = msg.contacts as any;
            const { data: lead } = await supabase
              .from('leads')
              .select('id, pipeline_stage, created_at')
              .or(`contact_id.eq.${contact.id},phone_whatsapp.eq.${contact.phone}`)
              .eq('organization_id', contact.organization_id || msg.organization_id)
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle();
            
            (msg as any).leadCreated = !!lead;
            (msg as any).leadInfo = lead;
            
            if (!lead && (contact.phone || contact.email)) {
              results.errors.push(
                `⚠️ Mensagem INBOUND ${msg.id}: Contato tem ${contact.phone ? 'phone' : ''} ${contact.email ? 'email' : ''} mas lead NÃO foi criado!`
              );
            }
          }
        }
      }
    } catch (e: any) {
      results.errors.push(`Erro ao buscar mensagens: ${e.message}`);
    }

    return NextResponse.json({
      ok: true,
      results,
      summary: {
        totalRecentMessages: results.allRecentMessages.length,
        inboundMessagesCount: results.inboundMessages.length,
        outboundMessagesCount: results.outboundMessages.length,
        messagesWithoutContactCount: results.messagesWithoutContact.length,
        errorsCount: results.errors.length,
        hasProblems: results.messagesWithoutContact.length > 0 || results.errors.length > 0
      }
    });

  } catch (error: any) {
    return NextResponse.json({
      ok: false,
      error: error.message || String(error)
    }, { status: 500 });
  }
}




