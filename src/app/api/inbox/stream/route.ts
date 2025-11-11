import { eventBus, NormalizedMessage } from "@/lib/eventBus";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const encoder = new TextEncoder();
  
  let cleanupRef: (() => void) | null = null;

  const readable = new ReadableStream({
    start(controller) {
      let isClosed = false;
      let pingInterval: NodeJS.Timeout | null = null;
      let abortHandler: (() => void) | null = null;
      
      const send = (data: any) => {
        if (isClosed) {
          console.log('⚠️ SSE: Attempted to send data to closed controller');
          return false;
        }
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
          return true;
        } catch (error) {
          console.error('❌ SSE: Error enqueuing data:', error);
          isClosed = true;
          return false;
        }
      };
      
      const cleanup = () => {
        if (isClosed) return; // Evitar cleanup duplo
        isClosed = true;
        if (pingInterval) {
          clearInterval(pingInterval);
          pingInterval = null;
        }
        eventBus.off("inbox:newMessage", onNew);
        try {
          if (abortHandler && 'signal' in request) {
            // @ts-ignore - Request in Next has signal
            request.signal?.removeEventListener?.('abort', abortHandler);
          }
        } catch {}
        try {
          if (controller.desiredSize !== null) { // Verificar se ainda está aberto
            controller.close();
          }
        } catch (error) {
          console.error('❌ SSE: Error closing controller:', error);
        }
      };
      cleanupRef = cleanup;

      const onNew = (payload: NormalizedMessage) => {
        // ✅ Log reduzido - apenas em desenvolvimento e com limitação
        if (process.env.NODE_ENV === 'development') {
          // Log apenas a cada 10 mensagens para não sobrecarregar
          if (Math.random() < 0.1) {
            console.log('📡 SSE: Enviando mensagem ao cliente');
          }
        }
        
        if (isClosed) {
          return; // Silenciar - não é erro crítico
        }
        const outType = (payload as any)?.event_type === 'reaction' ? 'reaction' : 'message';
        const success = send({ type: outType, payload });
        if (!success) {
          cleanup();
        }
      };

      // keep-alive ping
      pingInterval = setInterval(() => {
        if (isClosed) {
          if (pingInterval) {
            clearInterval(pingInterval);
            pingInterval = null;
          }
          return;
        }
        try {
          const success = send({ type: "ping", ts: Date.now() });
          if (!success) {
            cleanup();
          }
        } catch (error) {
          console.error('❌ SSE: Error in ping:', error);
          cleanup();
        }
      }, 30000); // Aumentar para 30s para reduzir frequência

      eventBus.on("inbox:newMessage", onNew);

      // initial hello
      send({ type: "hello", message: "Connected to inbox stream" });

      // Encerrar quando o cliente abortar a requisição (fecha aba/navega)
      try {
        // @ts-ignore - Request in Next has signal
        const signal: AbortSignal | undefined = request?.signal;
        if (signal) {
          abortHandler = () => {
            console.log('🔌 SSE: Request aborted by client');
            cleanup();
          };
          signal.addEventListener('abort', abortHandler);
        }
      } catch {}

      return cleanup;
    },
    cancel() {
      // Garantir cleanup quando o stream é cancelado pelo consumidor
      try {
        cleanupRef?.();
      } catch {}
    }
  });

  return new Response(readable, {
    headers: {
      "Cache-Control": "no-cache, no-transform",
      "Content-Type": "text/event-stream; charset=utf-8",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Cache-Control"
    }
  });
}
