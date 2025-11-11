export const runtime = "nodejs";
const WS_URL = process.env.WS_URL || "http://localhost:8080";

export async function GET() {
  try {
    const r = await fetch(`${WS_URL}/status`, { cache: "no-store" });
    const data = await r.json();
    
    return Response.json({ 
      success: true,
      data: {
        connected: data?.state === "open",
        state: data?.state || "unknown",
        hasQR: data?.hasQR || false,
        hasPairCode: data?.hasPairCode || false,
        lastError: data?.lastError || null,
        circuitOpen: data?.circuitOpen || false,
        backoffAttempts: data?.backoffAttempts || 0
      }
    }, { status: 200 });
  } catch (e: any) {
    // Silenciar erros de conexão quando WS-Bot não está rodando
    // Não logar em produção - apenas em dev
    if (process.env.NODE_ENV === 'development' && e?.code !== 'ECONNREFUSED') {
      console.error('Erro ao consultar status do WS-Bot:', e);
    }
    return Response.json({ 
      success: false,
      data: {
        connected: false,
        state: "error",
        hasQR: false,
        hasPairCode: false,
        lastError: e?.message || String(e),
        circuitOpen: false,
        backoffAttempts: 0
      }
    }, { status: 200 });
  }
}