// Next.js App Router
export const runtime = "nodejs"; // evita Edge

const WS_URL = process.env.WS_BOT_URL || "http://localhost:8080";

async function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 8000) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch(url, { ...init, signal: ac.signal, cache: "no-store" });
    return r;
  } finally {
    clearTimeout(t);
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const forceReset = url.searchParams.get('reset') === 'true';
    
    // 1. Verificar status primeiro (rápido, timeout curto)
    let statusData: any = null;
    try {
      const statusRes = await fetchWithTimeout(`${WS_URL}/status`, {}, 3000);
      if (statusRes.ok) {
        statusData = await statusRes.json();
      }
    } catch (e) {
      // Se não conseguir status, WS-Bot pode não estar rodando
      return Response.json({ 
        success: false, 
        error: "WS-Bot não está respondendo. Verifique se está rodando na porta 8080." 
      }, { status: 503 });
    }
    
    // 2. Se já está conectado, não precisa de QR
    if (statusData?.state === "open") {
      return Response.json({ 
        success: false, 
        error: "Já conectado, QR não é necessário",
        connected: true 
      }, { status: 409 });
    }
    
    // 3. Se circuit breaker está ativo E foi solicitado reset, resetar
    if (forceReset && statusData?.circuitOpen) {
      try {
        console.log('🔄 Circuit breaker ativo, resetando...');
        await fetchWithTimeout(`${WS_URL}/reset-auth`, { method: "POST" }, 3000);
        await new Promise(resolve => setTimeout(resolve, 500));
        // Verificar status novamente após reset
        const statusRes2 = await fetchWithTimeout(`${WS_URL}/status`, {}, 2000);
        if (statusRes2.ok) {
          statusData = await statusRes2.json();
        }
      } catch (e) {
        console.warn('⚠️ Erro ao resetar (continuando mesmo assim):', e);
      }
    }
    
    // 4. Se não tem QR e não está connecting/blocked, inicializar
    if (!statusData?.hasQR && statusData?.state !== "connecting" && statusData?.state !== "blocked") {
      console.log('🚀 Inicializando WS-Bot...');
      try {
        await fetchWithTimeout(`${WS_URL}/init`, { method: "POST" }, 3000);
        // Aguardar 1.5s para o socket iniciar (menos que antes)
        await new Promise(resolve => setTimeout(resolve, 1500));
      } catch (e) {
        console.warn('⚠️ Erro ao inicializar (pode já estar inicializando):', e);
      }
    }

    // 5. Tenta pegar QR (timeout menor - 5s)
    const r = await fetchWithTimeout(`${WS_URL}/qr`, {}, 5000);
    
    // Se timeout, retornar pending ao invés de erro
    if (!r.ok && r.status !== 202) {
      const errorData = await r.json().catch(() => ({}));
      
      // Se for circuit breaker, sugerir reset
      if (errorData.error?.includes('circuit') || errorData.error?.includes('423')) {
        return Response.json({ 
          success: false, 
          pending: true,
          error: "Circuit breaker ativo. Aguarde alguns segundos ou reset manualmente.",
          message: "Gerando QR. Repetir em 2s." 
        }, { status: 202 });
      }
      
      return Response.json({ 
        success: false, 
        pending: true,
        error: errorData?.error || "Aguardando QR Code...",
        message: "Gerando QR. Repetir em 2s." 
      }, { status: 202 });
    }
    
    const data = await r.json();

    if (r.status === 202 && data?.pending) {
      return Response.json({ success: false, pending: true, message: "Gerando QR. Repetir em 2s." }, { status: 202 });
    }
    if (!r.ok) {
      return Response.json({ success: false, pending: true, error: data?.error || "Aguardando QR Code...", message: "Gerando QR. Repetir em 2s." }, { status: 202 });
    }

    return Response.json({ success: true, dataURL: data.dataURL });
  } catch (e: any) {
    // Em caso de timeout ou erro, retornar pending ao invés de erro fatal
    const msg = e?.name === "AbortError" ? "Aguardando WS-Bot..." : (e?.message || String(e));
    return Response.json({ 
      success: false, 
      pending: true,
      error: msg,
      message: "Gerando QR. Repetir em 2s." 
    }, { status: 202 });
  }
}