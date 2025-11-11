import { eventBus, NormalizedMessage } from "@/lib/eventBus";
import { addMessageToStore, updateMessageReaction } from "@/lib/messageStore";

export const runtime = "nodejs";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    // ✅ REMOVIDO: Validação que bloqueava broadcast sem agente ativo
    // Agora processamos mensagens mesmo sem agente - o trigger vai criar leads em "Novos Leads Manual"
    const supabase = createServiceClient();
    
    // Verificar agente apenas para log (não bloquear)
    const { data: agentCheck } = await supabase
      .from('ai_agent_channels')
      .select(`
        agent_id,
        is_active,
        ai_agents!inner(
          id,
          is_active
        )
      `)
      .eq('channel_type', 'WHATSAPP_WEB' as any)
      .eq('is_active', true)
      .eq('ai_agents.is_active', true)
      .limit(1)
      .maybeSingle();

    if (agentCheck && agentCheck.ai_agents) {
      console.log('✅ [BROADCAST] Agente ativo encontrado. Processando broadcast...');
    } else {
      console.warn('⚠️ [BROADCAST] Nenhum agente ativo, mas processando mensagem mesmo assim (trigger criará lead em "Novos Leads Manual")');
    }
    
    const msg = (await req.json()) as Partial<NormalizedMessage>;
    
    // valida mínimo
    if (!msg?.external_id || !msg?.contact_phone || (!msg?.body && msg?.event_type !== 'reaction')) {
      return Response.json({ ok: false, error: "Payload inválido" }, { status: 400 });
    }
    
    // ✅ CRÍTICO: Buscar organization_id do contato se não estiver no payload
    let organizationId: string | undefined = msg.organization_id as string | undefined;
    
    if (!organizationId && msg.contact_phone) {
      try {
        const { data: contact } = await supabase
          .from('contacts')
          .select('organization_id')
          .eq('phone', String(msg.contact_phone).replace(/[^\d+]/g, ""))
          .maybeSingle();
        
        if (contact?.organization_id) {
          organizationId = contact.organization_id;
        }
      } catch (e) {
        console.warn('⚠️ [BROADCAST] Erro ao buscar organization_id do contato:', e);
      }
    }
    
    const payload: NormalizedMessage = {
      external_id: String(msg.external_id),
      contact_phone: String(msg.contact_phone).replace(/[^\d+]/g, ""),
      contact_name: msg.contact_name ? String(msg.contact_name) : undefined,
      contact_avatar_url: msg.contact_avatar_url ? String(msg.contact_avatar_url) : undefined,
      direction: (msg.direction === "out" ? "out" : "in") as "in" | "out",
      body: msg.body ? String(msg.body) : '',
      channel: (msg.channel || "whatsapp") as any,
      created_at: msg.created_at || new Date().toISOString(),
      message_type: msg.message_type || "text",
      media_info: msg.media_info || null,
      event_type: (msg.event_type as any) || 'message',
      target_external_id: msg.target_external_id,
      quoted_external_id: msg.quoted_external_id,
      organization_id: organizationId,
      agent_id: msg.agent_id ? String(msg.agent_id) : undefined
    };
    
    console.log('📡 Broadcasting message:', payload);
    
    // Salva no store em memória: reactions atualizam alvo; mensagens criam/atualizam
    if (payload.event_type === 'reaction' && payload.target_external_id) {
      updateMessageReaction(payload.target_external_id, (payload.media_info as any)?.emoji);
    } else {
      addMessageToStore(payload);
    }
    
    // Emite evento para SSE
    console.log('📡 Emitindo evento inbox:newMessage...');
    eventBus.emit("inbox:newMessage", payload);
    console.log('📡 Evento emitido com sucesso');
    
    return Response.json({ ok: true });
  } catch (e: any) {
    console.error('❌ Error in broadcast:', e);
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
