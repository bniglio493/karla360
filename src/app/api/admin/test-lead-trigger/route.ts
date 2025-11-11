import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

/**
 * API para testar o trigger de criação automática de leads
 * Verifica se o trigger está funcionando corretamente
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient();
    
    const results: any = {
      triggerExists: false,
      functionExists: false,
      recentMessages: [],
      recentLeads: [],
      testResult: null,
      errors: []
    };

    // 1. Verificar se o trigger existe (usando query direta)
    try {
      // Buscar informações sobre mensagens recentes e seus contatos
      const { data: messagesWithContacts, error: msgError } = await supabase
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
        .limit(5);

      if (messagesWithContacts) {
        results.recentInboundMessages = messagesWithContacts;
        
        // Para cada mensagem INBOUND, verificar se tem lead
        for (const msg of messagesWithContacts) {
          const contact = (msg as any).contacts;
          if (contact) {
            const { data: lead } = await supabase
              .from('leads')
              .select('id, pipeline_stage, created_at, phone_whatsapp, email')
              .or(`contact_id.eq.${contact.id},phone_whatsapp.eq.${contact.phone}`)
              .eq('organization_id', contact.organization_id || msg.organization_id)
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle();
            
            (msg as any).contactHasPhone = !!contact.phone;
            (msg as any).contactHasEmail = !!contact.email;
            (msg as any).leadCreated = !!lead;
            (msg as any).leadInfo = lead;
            
            if (!lead && (contact.phone || contact.email)) {
              results.errors.push(`⚠️ Mensagem ${msg.id} (${msg.created_at}): Contato tem phone/email mas lead NÃO foi criado!`);
            }
          }
        }
      }
    } catch (e: any) {
      results.errors.push(`Erro ao verificar mensagens: ${e.message}`);
    }

    // 3. Buscar mensagens recentes (últimas 5)
    try {
      const { data: messages, error: messagesError } = await supabase
        .from('messages')
        .select('id, contact_id, direction, channel, content, created_at, organization_id')
        .order('created_at', { ascending: false })
        .limit(5);

      if (messages) {
        results.recentMessages = messages;
        
        // Para cada mensagem, verificar se tem lead correspondente
        for (const msg of messages) {
          if (msg.direction === 'INBOUND') {
            const { data: lead } = await supabase
              .from('leads')
              .select('id, pipeline_stage, created_at')
              .eq('contact_id', msg.contact_id)
              .eq('organization_id', msg.organization_id)
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle();
            
            (msg as any).hasLead = !!lead;
            (msg as any).leadInfo = lead;
          }
        }
      }
    } catch (e: any) {
      results.errors.push(`Erro ao buscar mensagens: ${e.message}`);
    }

    // 4. Buscar leads recentes (últimos 5)
    try {
      const { data: leads, error: leadsError } = await supabase
        .from('leads')
        .select('id, contact_id, pipeline_stage, phone_whatsapp, email, created_at, organization_id')
        .order('created_at', { ascending: false })
        .limit(5);

      if (leads) {
        results.recentLeads = leads;
      }
    } catch (e: any) {
      results.errors.push(`Erro ao buscar leads: ${e.message}`);
    }

    // 5. Teste: Criar uma mensagem de teste e verificar se o lead é criado
    try {
      // Buscar um contato existente ou criar um de teste
      let testContactId: string;
      const { data: existingContact } = await supabase
        .from('contacts')
        .select('id, phone, email, organization_id')
        .limit(1)
        .maybeSingle();

      if (existingContact) {
        testContactId = existingContact.id;
      } else {
        // Criar contato de teste
        const { data: newContact, error: createContactError } = await supabase
          .from('contacts')
          .insert({
            name: 'Teste Trigger',
            phone: `+551199999999${Date.now().toString().slice(-4)}`,
            organization_id: '00000000-0000-0000-0000-000000000001',
            created_by: '00000000-0000-0000-0000-000000000004',
            updated_by: '00000000-0000-0000-0000-000000000004'
          })
          .select('id')
          .single();

        if (createContactError) throw createContactError;
        testContactId = newContact.id;
      }

      // Criar mensagem de teste
      const { data: testMessage, error: testMessageError } = await supabase
        .from('messages')
        .insert({
          contact_id: testContactId,
          external_id: `test-${Date.now()}`,
          channel: 'WHATSAPP',
          direction: 'INBOUND',
          content: 'Teste de trigger de criação de lead',
          thread_id: (existingContact?.phone || `+551199999999${Date.now().toString().slice(-4)}`).replace(/[^\d+]/g, ''),
          organization_id: existingContact?.organization_id || '00000000-0000-0000-0000-000000000001',
          created_by: '00000000-0000-0000-0000-000000000004',
          updated_by: '00000000-0000-0000-0000-000000000004',
          // Não incluir status - deixar o default do banco
        })
        .select('id, contact_id, direction')
        .single();

      if (testMessageError) {
        results.errors.push(`Erro ao criar mensagem de teste: ${testMessageError.message}`);
      } else {
        // Aguardar 2 segundos para o trigger executar
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Verificar se o lead foi criado
        const { data: testLead, error: testLeadError } = await supabase
          .from('leads')
          .select('id, pipeline_stage, created_at')
          .eq('contact_id', testContactId)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        results.testResult = {
          messageCreated: !!testMessage,
          messageId: testMessage?.id,
          leadCreated: !!testLead,
          leadId: testLead?.id,
          pipelineStage: testLead?.pipeline_stage,
          contactId: testContactId
        };

        if (!testLead) {
          results.errors.push('⚠️ TESTE FALHOU: Lead não foi criado pelo trigger após 2 segundos');
        }
      }
    } catch (e: any) {
      results.errors.push(`Erro no teste: ${e.message}`);
    }

    return NextResponse.json({
      ok: true,
      results,
      summary: {
        triggerExists: results.triggerExists,
        functionExists: results.functionExists,
        recentMessagesCount: results.recentMessages.length,
        recentLeadsCount: results.recentLeads.length,
        testPassed: results.testResult?.leadCreated || false,
        errorsCount: results.errors.length
      }
    });

  } catch (error: any) {
    return NextResponse.json({
      ok: false,
      error: error.message || String(error)
    }, { status: 500 });
  }
}
