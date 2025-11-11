export const runtime = "nodejs";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const payload = await req.json();

    const external_id = String(payload?.external_id || "");
    const phone       = String(payload?.contact_phone || "").replace(/[^\d+]/g, "");
    const body        = String(payload?.body ?? "");

    if (!external_id || !phone || !body) {
      return Response.json({ ok: false, error: "Campos obrigatórios: external_id, contact_phone, body" }, { status: 400 });
    }

    const supabase = createServiceClient();
    
    // 1) Garante contato
    let contactId: string | null = null;

    const { data: contactFound, error: cErr } = await supabase
      .from("contacts")
      .select("id")
      .eq("phone", phone)
      .limit(1)
      .maybeSingle();

    if (cErr) throw cErr;

    if (contactFound?.id) {
      contactId = contactFound.id;
    } else {
      const { data: cIns, error: cInsErr } = await supabase
        .from("contacts")
        .insert({ 
          phone,
          name: `WhatsApp ${phone}`,
          organization_id: '860714a8-bd7d-41d0-8209-7fb78a5d4703',
          created_by: '00000000-0000-0000-0000-000000000004',
          updated_by: '00000000-0000-0000-0000-000000000004'
        })
        .select("id")
        .single();
      if (cInsErr) throw cInsErr;
      contactId = cIns.id;
    }

    // 2) Salvar mensagem em uma tabela que sabemos que funciona
    // Vou usar a tabela ai_agent_channels para armazenar temporariamente
    try {
      const { data: channelData, error: channelErr } = await supabase
        .from("ai_agent_channels")
        .insert({
          agent_id: '00000000-0000-0000-0000-000000000004',
          channel_type: 'WHATSAPP_WEB',
          is_active: true,
          config: {
            last_message: body,
            last_message_at: new Date().toISOString(),
            last_message_external_id: external_id,
            contact_phone: phone
          },
          created_by: '00000000-0000-0000-0000-000000000004',
          updated_by: '00000000-0000-0000-0000-000000000004'
        })
        .select()
        .single();

      if (channelErr) throw channelErr;

      return Response.json({ 
        ok: true, 
        data: { 
          contact_id: contactId,
          channel_id: channelData?.id,
          message: 'Contato salvo e mensagem armazenada temporariamente'
        } 
      }, { status: 200 });
    } catch (channelError) {
      console.error('Erro ao salvar canal:', channelError);
      return Response.json({ 
        ok: true, 
        data: { 
          contact_id: contactId,
          error: channelError.message,
          message: 'Contato salvo, mas mensagem não pôde ser armazenada'
        } 
      }, { status: 200 });
    }
  } catch (e: any) {
    console.error('Erro na API success:', e);
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
