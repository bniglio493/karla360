import React, { useEffect, useMemo, useRef, useState } from "react";
import { useWebSocket } from "@/hooks/useWebSocket";
import { CheckCircle, Loader2, AlertCircle } from "lucide-react";

type Props = { 
  serverUrl: string;
  onConnected?: () => void;
  onError?: (error: string) => void;
};

async function fetchStatus(): Promise<{ state?: string } | null> {
  try {
    const r = await fetch("/api/whatsapp/status", { cache: "no-store" });
    if (!r.ok) return null;
    return r.json();
  } catch {
    return null;
  }
}

export default function WhatsappQRClient({ serverUrl, onConnected, onError }: Props) {
  // 1) Hook já retorna funções ESTÁVEIS — nada de TDZ
  const { status: wsStatus, lastMessage, requestQR, refreshQR, disconnect } = useWebSocket({ url: serverUrl });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [qrStr, setQrStr] = useState<string | null>(null);
  const [expiresIn, setExpiresIn] = useState<number>(60);
  const [connected, setConnected] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 2) Desenho do QR no Canvas com tratamento de erro para dados grandes
  const drawQR = useMemo(() => {
    return async (data: string) => {
      if (!canvasRef.current) return;
      
      // Se os dados são muito grandes, mostrar mensagem de erro
      if (data.length > 2000) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#f0f0f0';
          ctx.fillRect(0, 0, 256, 256);
          ctx.fillStyle = '#333';
          ctx.font = '14px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('QR Code muito grande', 128, 120);
          ctx.fillText('Use o QR do terminal', 128, 140);
        }
        return;
      }
      
      try {
        const { default: QRCode } = await import("qrcode"); // lazy
        await QRCode.toCanvas(canvasRef.current, data, { 
          width: 256, 
          margin: 2,
          errorCorrectionLevel: 'M'
        });
      } catch (error) {
        console.error('Erro ao gerar QR Code:', error);
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#f0f0f0';
          ctx.fillRect(0, 0, 256, 256);
          ctx.fillStyle = '#d32f2f';
          ctx.font = '14px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('Erro ao gerar QR', 128, 120);
          ctx.fillText('Verifique o terminal', 128, 140);
        }
      }
    };
  }, []);

  // 3) Reage às mensagens do WS-Bot
  useEffect(() => {
    if (!lastMessage) return;

    if (lastMessage.type === "qr" && typeof lastMessage.data === "string") {
      setConnected(false);
      setError(null);
      setQrStr(lastMessage.data);
      setExpiresIn(60);
      // desenha
      drawQR(lastMessage.data);
    }

    if (lastMessage.type === "connected" || (lastMessage.type === "connection" && lastMessage.state === "open")) {
      setConnected(true);
      setQrStr(null);
      setExpiresIn(0);
      // limpa o canvas
      const c = canvasRef.current;
      if (c) {
        const ctx = c.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, c.width, c.height);
      }
      // chama callback de conexão
      onConnected?.();
      // desconecta o WebSocket já que não precisamos mais
      setTimeout(() => {
        try {
          disconnect();
        } catch (error) {
          // Ignora erros de desconexão
        }
      }, 2000);
    }

    if (lastMessage.type === "error") {
      const errorMsg = lastMessage.message || "Erro no WebSocket";
      
      // Filtrar erros temporários normais do Baileys durante conexão
      const isTemporaryError = 
        errorMsg.includes("515") || // Stream error (normal durante startup)
        errorMsg.includes("undefined undefined") || // Erro de parsing temporário
        errorMsg.includes("Stream Errored") || // Erro de stream temporário
        errorMsg.includes("restart required"); // Restart normal
      
      // Só mostrar erros permanentes
      if (!isTemporaryError) {
        setError(errorMsg);
        onError?.(errorMsg);
        
        if (process.env.NODE_ENV === 'development') {
          console.log('[WhatsApp] Erro permanente:', errorMsg);
        }
      } else if (process.env.NODE_ENV === 'development') {
        console.log('[WhatsApp] Erro temporário ignorado:', errorMsg);
      }
    }
  }, [lastMessage, drawQR]);

  // 4) Contador regressivo do QR (60s)
  useEffect(() => {
    if (!qrStr || connected) return;
    const t = setInterval(() => {
      setExpiresIn((s) => {
        if (s <= 1) {
          // expirou — pede novo
          refreshQR();
          return 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [qrStr, refreshQR, connected]);

  // 5) Fallback para reconhecer conexão se o WS-Bot não envia "connected"
  useEffect(() => {
    if (connected) return;
    const id = setInterval(async () => {
      const st = await fetchStatus();
      if (st?.state === "open") {
        setConnected(true);
        setQrStr(null);
        setExpiresIn(0);
      }
    }, 3000);
    return () => clearInterval(id);
  }, [connected]);

  // 6) Ao abrir e o socket ficar "open", aguardar um pouco antes de pedir QR
  // Isso dá tempo para o backend processar e estar pronto
  useEffect(() => {
    if (wsStatus === "open" && !connected && !qrStr) {
      // Aguardar 1-2 segundos para garantir que o backend está pronto
      const timeout = setTimeout(() => {
        requestQR(); // servidor deve responder com {type:"qr", data:"..."}
      }, 2000);
      return () => clearTimeout(timeout);
    }
  }, [wsStatus, requestQR, connected, qrStr]);

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <h3 className="text-xl font-semibold text-gray-800">WhatsApp Web</h3>

      {connected ? (
        <div className="flex flex-col items-center gap-3 py-6">
          <div className="bg-green-50 p-4 rounded-full">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          <p className="text-lg font-semibold text-green-700">Conectado com sucesso!</p>
          <p className="text-sm text-gray-600">Seu WhatsApp está pronto para usar</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-600 text-center mb-2">
            Escaneie o QR Code com seu WhatsApp para conectar
          </p>
          
          <canvas ref={canvasRef} width={256} height={256} className="rounded-lg border-2 border-gray-300 shadow-sm" />
          
          <div className="text-sm text-gray-600 font-medium">
            {wsStatus === "connecting" && (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Preparando QR Code...</span>
              </div>
            )}
            {wsStatus === "open" && qrStr && (
              <div className="text-center">
                <p className="text-gray-700">Expira em <span className="font-bold text-orange-600">{expiresIn}s</span></p>
                <p className="text-xs text-gray-500 mt-1">Abra o WhatsApp no seu celular</p>
              </div>
            )}
            {wsStatus === "open" && !qrStr && (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Gerando QR Code...</span>
              </div>
            )}
            {wsStatus === "closed" && (
              <div className="flex items-center gap-2 text-orange-600">
                <AlertCircle className="h-4 w-4" />
                <span>Reconectando...</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => refreshQR()}
              className="px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-colors text-sm font-medium"
            >
              🔄 Atualizar QR Code
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
              <p className="text-red-700 text-sm font-medium">Não foi possível conectar</p>
              <p className="text-red-600 text-xs mt-1">Tente atualizar o QR Code</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}