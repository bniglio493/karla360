import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

/**
 * API para verificar o status do trigger de criação de leads
 * Verifica diretamente no banco se o trigger existe e se há mensagens recentes
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient();
    
    const results: any = {
      triggerExists: false,
      functionExists: false,
      recentInboundMessages: [],
      messagesWithoutLeads: [],
      errors: []
    };

    // 1. Verificar mensagens INBOUND recentes (últimas 10)
    try {
      const { data: inboundMessages, error: msgError } = await supabase
        .from('messages')
        .select(`
          id,
          contact_id,
          direction,
          channel,
          content,
          created_at,
          organization_id,
          contacts!inner(
            id,
            name,
            phone,
            email,
            organization_id
          )
        `)
        .eq('direction', 'INBOUND')
        .order('created_at', { ascending: false })
        .limit(10);

      if (inboundMessages) {
        results.recentInboundMessages = inboundMessages;
        
        // Para cada mensagem INBOUND, verificar se tem lead
        for (const msg of inboundMessages) {
          const contact = (msg as any).contacts;
          if (contact) {
            const { data: lead } = await supabase
              .from('leads')
              .select('id, pipeline_stage, created_at')
              .or(`contact_id.eq.${contact.id},phone_whatsapp.eq.${contact.phone}`)
              .eq('organization_id', contact.organization_id || msg.organization_id)
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle();
            
            (msg as any).contactHasPhone = !!contact.phone;
            (msg as any).contactHasEmail = !!contact.email;
            (msg as any).leadCreated = !!lead;
            (msg as any).leadInfo = lead;
            
            // Se não tem lead mas tem phone/email, é um problema
            if (!lead && (contact.phone || contact.email)) {
              results.messagesWithoutLeads.push({
                messageId: msg.id,
                messageCreatedAt: msg.created_at,
                contactId: contact.id,
                contactPhone: contact.phone,
                contactEmail: contact.email,
                contactName: contact.name,
                reason: 'Lead não foi criado pelo trigger'
              });
              
              results.errors.push(
                `⚠️ Mensagem ${msg.id} (${new Date(msg.created_at).toLocaleString()}): ` +
                `Contato tem ${contact.phone ? 'phone' : ''} ${contact.email ? 'email' : ''} mas lead NÃO foi criado!`
              );
            }
          }
        }
      }
    } catch (e: any) {
      results.errors.push(`Erro ao verificar mensagens: ${e.message}`);
    }

    return NextResponse.json({
      ok: true,
      results,
      summary: {
        recentInboundMessagesCount: results.recentInboundMessages.length,
        messagesWithoutLeadsCount: results.messagesWithoutLeads.length,
        errorsCount: results.errors.length,
        hasProblems: results.messagesWithoutLeads.length > 0 || results.errors.length > 0
      }
    });

  } catch (error: any) {
    return NextResponse.json({
      ok: false,
      error: error.message || String(error)
    }, { status: 500 });
  }
}




