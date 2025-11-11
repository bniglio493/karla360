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

    // 2) Usar SQL direto para contornar trigger
    const { data: messageData, error: mErr } = await supabase
      .rpc('exec_sql', {
        sql: `
          INSERT INTO messages (
            contact_id, external_id, content, channel, direction, 
            thread_id, organization_id, created_at, created_by, updated_by
          ) VALUES (
            '${contactId}', '${external_id}', '${body.replace(/'/g, "''")}', 
            'WHATSAPP', 'INBOUND', '${phone}', 
            '860714a8-bd7d-41d0-8209-7fb78a5d4703', 
            NOW(), 
            '00000000-0000-0000-0000-000000000004', 
            '00000000-0000-0000-0000-000000000004'
          ) RETURNING id;
        `
      });

    if (mErr) {
      console.error('Erro ao inserir mensagem:', mErr);
      return Response.json({ ok: false, error: mErr.message }, { status: 500 });
    }

    return Response.json({ ok: true, data: messageData }, { status: 200 });
  } catch (e: any) {
    console.error('Erro na API raw:', e);
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
