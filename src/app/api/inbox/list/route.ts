import { getMessagesFromStore } from "@/lib/messageStore";
import { createServiceClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    // 1. Buscar mensagens do messageStore (envios recentes, não persistem no banco ainda)
    const storeMessages = getMessagesFromStore();
    
    // 2. Buscar mensagens do Supabase (recebimentos, já persistidas)
    const supabase = createServiceClient();
    const { data: dbMessages, error } = await supabase
      .from('messages')
      .select('id, external_id, contact_id, channel, direction, content, media_url, media_type, created_at, thread_id')
      .order('created_at', { ascending: false })
      .limit(200);
    
    if (error) {
      console.error('❌ Error fetching messages from DB:', error);
    }
    
    // 3. Buscar nomes e avatares dos contatos
    const allContactIds = [
      ...storeMessages.map(m => m.contact_phone),
      ...(dbMessages?.map(m => m.thread_id).filter(Boolean) || [])
    ];
    
    const { data: contacts, error: contactsError } = await supabase
      .from('contacts')
      .select('id, name, avatar_url, phone')
      .in('phone', allContactIds);
    
    if (contactsError) {
      console.warn('⚠️ Error fetching contacts:', contactsError);
    }
    
    // 4. Enriquecer mensagens do banco com dados do contato
    const enrichedDbMessages = (dbMessages || []).map(msg => {
      const phone = msg.thread_id || '';
      const contact = contacts?.find(c => c.phone === phone);
      
      return {
        external_id: msg.external_id || msg.id,
        contact_phone: phone,
        contact_name: contact?.name || undefined,
        contact_avatar_url: contact?.avatar_url || undefined,
        direction: msg.direction === 'INBOUND' ? 'in' : 'out',
        body: msg.content || '',
        channel: 'whatsapp',
        message_type: msg.media_type || 'text',
        media_info: msg.media_url ? { url: msg.media_url } : null,
        created_at: msg.created_at
      };
    });
    
    // 5. Combinar mensagens do store + banco
    const allMessages = [...storeMessages, ...enrichedDbMessages];
    
    // 6. Remover duplicatas por external_id
    const uniqueMessages = Array.from(
      new Map(allMessages.map(msg => [msg.external_id, msg])).values()
    );
    
    // 7. Ordenar por created_at
    uniqueMessages.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    
    console.log('📋 Inbox list:', {
      total: uniqueMessages.length,
      fromStore: storeMessages.length,
      fromDB: enrichedDbMessages.length
    });
    
    return Response.json({ ok: true, data: uniqueMessages.slice(0, 200) });
  } catch (e: any) {
    console.error('❌ Error in inbox list:', e);
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}

