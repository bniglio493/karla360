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

    // 2) Salvar mensagem com valores mínimos mas válidos
    try {
      const { data: messageData, error: mErr } = await supabase
        .from("messages")
        .insert({
          contact_id: contactId,
          external_id: external_id,
          content: body,
          channel: 'WHATSAPP', // Valor válido do ENUM
          direction: 'INBOUND', // Valor válido do ENUM
          thread_id: phone,
          organization_id: '860714a8-bd7d-41d0-8209-7fb78a5d4703',
          created_at: new Date().toISOString(),
          created_by: '00000000-0000-0000-0000-000000000004',
          updated_by: '00000000-0000-0000-0000-000000000004'
        })
        .select()
        .single();

      if (mErr) {
        console.error('Erro ao inserir mensagem:', mErr);
        return Response.json({ 
          ok: false, 
          error: `Erro ao salvar mensagem: ${mErr.message}` 
        }, { status: 500 });
      }

      console.log('✅ Mensagem salva com sucesso:', messageData);
      return Response.json({ 
        ok: true, 
        data: { 
          contact_id: contactId, 
          message_id: messageData.id,
          message: "Contato e mensagem salvos com sucesso." 
        } 
      }, { status: 200 });

    } catch (e: any) {
      console.error('Erro ao salvar mensagem:', e);
      return Response.json({ 
        ok: false, 
        error: `Erro ao salvar mensagem: ${e?.message || String(e)}` 
      }, { status: 500 });
    }

  } catch (e: any) {
    console.error('Erro na API ingest-minimal:', e);
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}