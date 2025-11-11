export const runtime = "nodejs";
const WS_URL = process.env.WS_BOT_URL || "http://localhost:8080";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const phone = searchParams.get("phone");
  const url = phone ? `${WS_URL}/pair-code?phone=${encodeURIComponent(phone)}` : `${WS_URL}/pair-code`;
  try {
    const r = await fetch(url, { cache: "no-store" });
    const data = await r.json();
    if (!r.ok) return Response.json({ success: false, error: data?.error }, { status: r.status });
    return Response.json({ success: true, code: data.code });
  } catch (e: any) {
    return Response.json({ success: false, error: e?.message || String(e) }, { status: 500 });
  }
}