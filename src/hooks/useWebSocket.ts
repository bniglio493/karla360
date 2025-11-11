import { useEffect, useRef, useState, useCallback } from "react";

type WsMsg =
  | { type: "qr"; data: string }                 // data = string do QR
  | { type: "connected" }
  | { type: "connection"; state: "open" | "close" | "connecting" }
  | { type: "error"; message: string }
  | { [k: string]: any };

type UseWSOptions = {
  url: string;
  backoffMaxMs?: number;
};

export function useWebSocket({ url, backoffMaxMs = 30000 }: UseWSOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const [status, setStatus] = useState<"idle" | "connecting" | "open" | "closed">("idle");
  const [lastMessage, setLastMessage] = useState<WsMsg | null>(null);
  const backoffRef = useRef(0);
  const reconnectTimerRef = useRef<number | null>(null);

  const clearReconnect = () => {
    if (reconnectTimerRef.current) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  };

  const scheduleReconnect = useCallback(() => {
    clearReconnect();
    backoffRef.current = Math.min((backoffRef.current || 1000) * 2, backoffMaxMs);
    const wait = backoffRef.current + Math.floor(Math.random() * 300);
    reconnectTimerRef.current = window.setTimeout(() => {
      connect();
    }, wait);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backoffMaxMs]);

  const connect = useCallback(() => {
    try {
      // Evita múltiplas conexões simultâneas
      if (wsRef.current && (wsRef.current.readyState === WebSocket.CONNECTING || wsRef.current.readyState === WebSocket.OPEN)) {
        return;
      }
      
      setStatus("connecting");
      const ws = new WebSocket(url);
      wsRef.current = ws;

      // Timeout para conexão
      const connectionTimeout = setTimeout(() => {
        if (ws.readyState === WebSocket.CONNECTING) {
          console.log('WebSocket connection timeout, closing...');
          ws.close(1000, 'Connection timeout');
        }
      }, 10000); // 10 segundos

      ws.onopen = () => {
        clearTimeout(connectionTimeout);
        backoffRef.current = 0;
        setStatus("open");
      };

      ws.onmessage = (ev: MessageEvent) => {
        try {
          const msg: WsMsg = JSON.parse(ev.data);
          setLastMessage(msg);
          // Atualiza status pelo canal de controle, se existir
          if (msg.type === "connected" || (msg.type === "connection" && msg.state === "open")) {
            setStatus("open");
          }
        } catch (_) {
          // ignore parse errors
        }
      };

      ws.onerror = () => {
        // Silenciar completamente erros de WebSocket quando WS-Bot não está rodando
        // Não logar erros - são tratados no onclose
        if (ws.readyState === WebSocket.CLOSING || ws.readyState === WebSocket.CLOSED) {
          return;
        }
        setStatus("closed");
        // Só reconecta se não estiver fechando intencionalmente
        if (ws.readyState !== WebSocket.CLOSING && ws.readyState !== WebSocket.CLOSED) {
          try { ws.close(1000, 'Error occurred'); } catch {}
        }
      };

      ws.onclose = (event) => {
        clearTimeout(connectionTimeout);
        setStatus("closed");
        // Só reconecta se não foi fechamento intencional (código 1000) e não foi por timeout
        if (event.code !== 1000 && event.reason !== 'Connection timeout') {
          // Silenciar log de reconexão - reconectar silenciosamente
          scheduleReconnect();
        }
      };
    } catch (error) {
      setStatus("closed");
      scheduleReconnect();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  useEffect(() => {
    connect();
    return () => {
      clearReconnect();
      try { 
        if (wsRef.current && (wsRef.current.readyState === WebSocket.CONNECTING || wsRef.current.readyState === WebSocket.OPEN)) {
          // Só fechar se estiver conectando ou conectado
          // Remove event listeners primeiro para evitar logs desnecessários
          wsRef.current.onclose = null;
          wsRef.current.onerror = null;
          wsRef.current.close(1000); // Fechamento intencional
        }
      } catch (e) {
        // Silenciar completamente erros de cleanup
      }
      wsRef.current = null;
    };
  }, [connect]);

  // Função para fechar conexão intencionalmente
  const disconnect = useCallback(() => {
    clearReconnect();
    try {
      if (wsRef.current && (wsRef.current.readyState === WebSocket.CONNECTING || wsRef.current.readyState === WebSocket.OPEN)) {
        // Remove event listeners primeiro para evitar logs
        wsRef.current.onclose = null;
        wsRef.current.onerror = null;
        wsRef.current.close(1000);
      }
    } catch (e) {
      // Silenciar erros de desconexão
    }
    wsRef.current = null;
    setStatus("closed");
  }, []);

  /** Funções estáveis, já inicializadas — SEM TDZ */
  const send = useCallback((data: any) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return false;
    ws.send(JSON.stringify(data));
    return true;
  }, []);

  const requestQR = useCallback(() => send({ action: "request-qr" }), [send]);
  const refreshQR = useCallback(() => send({ action: "refresh-qr" }), [send]);

  return {
    status,          // "idle" | "connecting" | "open" | "closed"
    lastMessage,     // última mensagem WS
    send,            // função estável
    requestQR,       // função estável
    refreshQR,       // função estável
    disconnect,      // função para fechar conexão
  };
}