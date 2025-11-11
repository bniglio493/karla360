// src/app/api/messages/last/route.ts
export const runtime = "nodejs";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("messages")
      .select("id, contact_id, channel, direction, content, created_at")
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) throw error;
    return Response.json({ ok: true, data }, { status: 200 });
  } catch (e:any) {
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
