import { clearTestMessages } from '@/lib/messageStore'

export const runtime = "nodejs";

export async function POST() {
  try {
    clearTestMessages();
    return Response.json({ ok: true, message: "Test messages cleared" });
  } catch (e: any) {
    console.error('❌ Error clearing test messages:', e);
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
