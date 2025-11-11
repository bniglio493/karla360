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

    // 2) Salvar mensagem usando RPC para contornar trigger
    try {
      const { data: messageData, error: mErr } = await supabase.rpc('insert_message_direct', {
        p_contact_id: contactId,
        p_external_id: external_id,
        p_content: body,
        p_channel: 'WHATSAPP',
        p_direction: direction === 'in' ? 'INBOUND' : 'OUTBOUND',
        p_thread_id: phone,
        p_organization_id: '860714a8-bd7d-41d0-8209-7fb78a5d4703',
        p_created_by: '00000000-0000-0000-0000-000000000004',
        p_updated_by: '00000000-0000-0000-0000-000000000004'
      });

      if (mErr) {
        console.error('Erro ao inserir mensagem via RPC:', mErr);
        // Fallback: tentar inserção direta sem channel e direction
        const { data: fallbackData, error: fallbackErr } = await supabase
          .from("messages")
          .insert({
            contact_id: contactId,
            external_id: external_id,
            content: body,
            thread_id: phone,
            organization_id: '860714a8-bd7d-41d0-8209-7fb78a5d4703',
            created_at: new Date().toISOString(),
            created_by: '00000000-0000-0000-0000-000000000004',
            updated_by: '00000000-0000-0000-0000-000000000004'
          })
          .select()
          .single();

        if (fallbackErr) {
          console.error('Erro no fallback também:', fallbackErr);
          return Response.json({ 
            ok: false, 
            error: `Erro ao salvar mensagem: ${fallbackErr.message}` 
          }, { status: 500 });
        }

        console.log('✅ Mensagem salva via fallback:', fallbackData);
        return Response.json({ 
          ok: true, 
          data: { 
            contact_id: contactId, 
            message_id: fallbackData.id,
            message: "Contato e mensagem salvos via fallback." 
          } 
        }, { status: 200 });
      }

      console.log('✅ Mensagem salva via RPC:', messageData);
      return Response.json({ 
        ok: true, 
        data: { 
          contact_id: contactId, 
          message_id: messageData,
          message: "Contato e mensagem salvos com sucesso via RPC." 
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
    console.error('Erro na API ingest-direct:', e);
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
