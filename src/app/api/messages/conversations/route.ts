export const runtime = "nodejs";
import { createServiceClient } from "@/lib/supabase/server";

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

    // Para cada contato, simular uma conversa com base no nome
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
        source: 'unknown'
      },
      channel: 'WHATSAPP_WEB',
      lastMessage: {
        id: `sim-${contact.id}`,
        content: `Mensagem recebida via WhatsApp Web`,
        created_at: contact.updated_at,
        direction: 'INBOUND',
        channel: 'WHATSAPP_WEB'
      },
      unreadCount: 1,
      isStarred: false,
      isArchived: false,
      isAITransferred: false,
      lead: {
        score: 0,
        status: 'new',
        intent: 'unknown'
      },
      tags: [],
      source: 'unknown'
    }));

    return Response.json({ 
      ok: true, 
      data: conversations 
    }, { status: 200 });
  } catch (e: any) {
    console.error('Erro na API conversations:', e);
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
