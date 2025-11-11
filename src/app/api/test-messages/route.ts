import { createServiceClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const supabase = createServiceClient();
    
    // Testar consulta simples na tabela messages
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .limit(5);

    if (error) {
      console.error('❌ Error fetching messages:', error);
      return Response.json({ ok: false, error: error.message }, { status: 500 });
    }

    console.log('📋 Messages found:', data?.length || 0);
    return Response.json({ ok: true, data, count: data?.length || 0 });
  } catch (e: any) {
    console.error('❌ Error in test-messages:', e);
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
