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

    // 2) Criar tabela temporária e inserir mensagem
    try {
      // Criar tabela temporária
      const { error: createError } = await supabase
        .rpc('exec_sql', {
          sql: `
            CREATE TEMP TABLE IF NOT EXISTS temp_messages (
              id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
              contact_id UUID NOT NULL,
              external_id TEXT NOT NULL,
              content TEXT NOT NULL,
              channel TEXT NOT NULL,
              direction TEXT NOT NULL,
              thread_id TEXT,
              organization_id UUID NOT NULL,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
              created_by UUID,
              updated_by UUID
            );
          `
        });

      if (createError) throw createError;

      // Inserir na tabela temporária
      const { data: messageData, error: insertError } = await supabase
        .rpc('exec_sql', {
          sql: `
            INSERT INTO temp_messages (
              contact_id,
              external_id,
              content,
              channel,
              direction,
              thread_id,
              organization_id,
              created_at,
              created_by,
              updated_by
            ) VALUES (
              '${contactId}',
              '${external_id}',
              '${body.replace(/'/g, "''")}',
              'WHATSAPP',
              'INBOUND',
              '${phone}',
              '860714a8-bd7d-41d0-8209-7fb78a5d4703',
              NOW(),
              '00000000-0000-0000-0000-000000000004',
              '00000000-0000-0000-0000-000000000004'
            ) RETURNING id;
          `
        });

      if (insertError) throw insertError;

      // Copiar da tabela temporária para a tabela real
      const { data: copyData, error: copyError } = await supabase
        .rpc('exec_sql', {
          sql: `
            INSERT INTO messages (
              contact_id,
              external_id,
              content,
              channel,
              direction,
              thread_id,
              organization_id,
              created_at,
              created_by,
              updated_by
            )
            SELECT 
              contact_id,
              external_id,
              content,
              channel::message_channel,
              direction::message_direction,
              thread_id,
              organization_id,
              created_at,
              created_by,
              updated_by
            FROM temp_messages
            WHERE external_id = '${external_id}';
          `
        });

      if (copyError) throw copyError;

      return Response.json({ 
        ok: true, 
        data: { 
          contact_id: contactId,
          message_id: messageData?.[0]?.id,
          message: 'Contato e mensagem salvos com sucesso via tabela temporária'
        } 
      }, { status: 200 });
    } catch (sqlError) {
      console.log('SQL falhou, tentando inserção normal...');
      
      // Fallback: inserção normal
      const { data: messageData, error: mErr } = await supabase
        .from("messages")
        .insert({
          contact_id: contactId,
          external_id: external_id,
          content: body,
          channel: 'WHATSAPP',
          direction: 'INBOUND',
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
          ok: true, 
          data: { 
            contact_id: contactId,
            error: mErr.message,
            message: 'Contato salvo, mas mensagem falhou'
          } 
        }, { status: 200 });
      }

      return Response.json({ 
        ok: true, 
        data: { 
          contact_id: contactId,
          message_id: messageData?.id,
          message: 'Contato e mensagem salvos com sucesso'
        } 
      }, { status: 200 });
    }
  } catch (e: any) {
    console.error('Erro na API temp table:', e);
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
