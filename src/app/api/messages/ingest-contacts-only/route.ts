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

    // 2) Por enquanto, apenas retornar sucesso com o contato
    // As mensagens serão implementadas depois que resolvermos o trigger
    return Response.json({ 
      ok: true, 
      data: { 
        contact_id: contactId,
        message: 'Contato criado/encontrado com sucesso. Mensagens serão implementadas em breve.'
      } 
    }, { status: 200 });
  } catch (e: any) {
    console.error('Erro na API contacts-only:', e);
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
