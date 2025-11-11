import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();

    const external_id = String(payload?.external_id || "");
    const phone       = String(payload?.contact_phone || "").replace(/[^\d+]/g, "");
    const direction   = payload?.direction === "out" ? "out" : "in";
    const body        = String(payload?.body ?? "");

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
          organization_id: '860714a8-bd7d-41d0-8209-7fb78a5d4703',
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

    // 2) Salvar mensagem em uma tabela temporária (ai_agent_channels como workaround)
    try {
      const { data: messageData, error: mErr } = await supabase
        .from("ai_agent_channels")
        .insert({
          agent_id: '749eb194-115e-4a2d-9926-076e4fbe58f4', // ID do agente existente
          channel_type: 'WHATSAPP_WEB',
          is_active: true,
          config: {
            message_id: external_id,
            contact_phone: phone,
            content: body,
            direction: direction,
            timestamp: new Date().toISOString(),
            contact_id: contactId
          },
          created_by: '00000000-0000-0000-0000-000000000004',
          updated_by: '00000000-0000-0000-0000-000000000004'
        })
        .select()
        .single();

      if (mErr) {
        console.error('Erro ao inserir mensagem temporária:', mErr);
        return Response.json({ 
          ok: false, 
          error: `Erro ao salvar mensagem: ${mErr.message}` 
        }, { status: 500 });
      }

      console.log('✅ Mensagem salva temporariamente:', messageData);
      return Response.json({ 
        ok: true, 
        data: { 
          contact_id: contactId, 
          message_id: messageData.id,
          message: "Contato e mensagem salvos temporariamente." 
        } 
      }, { status: 200 });

    } catch (e: any) {
      console.error('Erro ao salvar mensagem temporária:', e);
      return Response.json({ 
        ok: false, 
        error: `Erro ao salvar mensagem: ${e?.message || String(e)}` 
      }, { status: 500 });
    }

  } catch (e: any) {
    console.error('Erro na API ingest-temp:', e);
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
