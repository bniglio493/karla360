import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();

    const external_id = String(payload?.external_id || "");
    const phone       = String(payload?.contact_phone || "").replace(/[^\d+]/g, "");
    const direction   = payload?.direction === "out" ? "out" : "in";
    const body        = String(payload?.body ?? "");
    const message_type = String(payload?.message_type || "text");
    const media_info = payload?.media_info || null;

    if (!external_id || !phone || !body) {
      return Response.json({ ok: false, error: "Campos obrigatórios: external_id, contact_phone, body" }, { status: 400 });
    }

    let contactId: string | null = null;
    const supabase = createServiceClient();
    
    // 1) Garante contato
    const { data: contactFound, error: cErr } = await supabase
      .from("contacts")
      .select("id")
      .eq("phone", phone)
      .limit(1)
      .maybeSingle();

    if (cErr) {
      console.error('Erro ao buscar contato:', cErr);
      throw cErr;
    }

    if (contactFound?.id) {
      contactId = contactFound.id;
    } else {
      const { data: cIns, error: cInsErr } = await supabase
        .from("contacts")
        .insert({ 
          phone,
          name: `WhatsApp ${phone}`,
          organization_id: '00000000-0000-0000-0000-000000000001',
          created_by: '00000000-0000-0000-0000-000000000004',
          updated_by: '00000000-0000-0000-0000-000000000004'
        })
        .select("id")
        .single();
      if (cInsErr) {
        console.error('Erro ao criar contato:', cInsErr);
        throw cInsErr;
      }
      contactId = cIns.id;
    }

    // 2) Atualizar canal existente com nova mensagem
    try {
      const { data: messageData, error: mErr } = await supabase
        .from("ai_agent_channels")
        .update({
          config: {
            last_message_id: external_id,
            last_contact_phone: phone,
            last_content: body,
            last_direction: direction,
            last_timestamp: new Date().toISOString(),
            last_contact_id: contactId,
            message_count: 1,
            last_message_type: message_type,
            last_media_info: media_info
          },
          updated_by: '00000000-0000-0000-0000-000000000004'
        })
        .eq('agent_id', '749eb194-115e-4a2d-9926-076e4fbe58f4')
        .eq('channel_type', 'WHATSAPP_WEB')
        .select()
        .single();

      if (mErr) {
        console.error('Erro ao atualizar canal:', mErr);
        return Response.json({ 
          ok: false, 
          error: `Erro ao salvar mensagem: ${mErr.message}` 
        }, { status: 500 });
      }

      console.log('✅ Mensagem salva no canal:', messageData);
      return Response.json({ 
        ok: true, 
        data: { 
          contact_id: contactId, 
          message_id: external_id,
          message: "Contato e mensagem salvos no canal." 
        } 
      }, { status: 200 });

    } catch (e: any) {
      console.error('Erro ao salvar mensagem no canal:', e);
      return Response.json({ 
        ok: false, 
        error: `Erro ao salvar mensagem: ${e?.message || String(e)}` 
      }, { status: 500 });
    }

  } catch (e: any) {
    console.error('Erro na API ingest-update:', e);
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
