import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = createServiceClient();
    
    // Buscar contatos com informações básicas
    const { data: contacts, error: contactsError } = await supabase
      .from("contacts")
      .select(`
        id,
        name,
        phone,
        created_at,
        updated_at
      `)
      .eq('organization_id', '00000000-0000-0000-0000-000000000001')
      .order('updated_at', { ascending: false });

    if (contactsError) throw contactsError;

    // Buscar mensagens do canal WhatsApp
    const { data: channelData, error: channelError } = await supabase
      .from("ai_agent_channels")
      .select("config")
      .eq('agent_id', '749eb194-115e-4a2d-9926-076e4fbe58f4')
      .eq('channel_type', 'WHATSAPP_WEB')
      .single();

    let lastMessage = null;
    if (channelData?.config) {
      lastMessage = {
        id: channelData.config.last_message_id || 'no-id',
        content: channelData.config.last_content || 'Nenhuma mensagem',
        created_at: channelData.config.last_timestamp || new Date().toISOString(),
        direction: channelData.config.last_direction === 'in' ? 'INBOUND' : 'OUTBOUND',
        channel: 'WHATSAPP_WEB'
      };
    }

    // Para cada contato, criar conversa
    const conversations = (contacts || []).map(contact => ({
      id: contact.id,
      contact: {
        id: contact.id,
        name: contact.name,
        phone: contact.phone,
        created_at: contact.created_at,
        updated_at: contact.updated_at,
        is_starred: false,
        is_archived: false,
        tags: [],
        source: 'whatsapp'
      },
      channel: 'WHATSAPP_WEB',
      lastMessage: lastMessage || {
        id: `sim-${contact.id}`,
        content: `Mensagem recebida via WhatsApp Web`,
        created_at: contact.updated_at,
        direction: 'INBOUND',
        channel: 'WHATSAPP_WEB'
      },
      unreadCount: lastMessage ? 1 : 0,
      isStarred: false,
      isArchived: false,
      isAITransferred: false,
      lead: {
        score: 0,
        status: 'new',
        intent: 'unknown'
      },
      tags: [],
      source: 'whatsapp'
    }));

    return Response.json({ 
      ok: true, 
      data: conversations 
    }, { status: 200 });
  } catch (e: any) {
    console.error('Erro na API de conversas reais:', e);
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
