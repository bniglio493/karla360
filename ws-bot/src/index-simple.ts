import "dotenv/config";
import express from "express";
import makeWASocket, {
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  DisconnectReason
} from "@whiskeysockets/baileys";
import Pino from "pino";
import qrcodeTerminal from "qrcode-terminal";
import QR from "qrcode";
import http from "http";
import process from "process";
import fs from "fs";

const PORT = Number(process.env.PORT || 8080);
const LOG_LEVEL = (process.env.LOG_LEVEL || "silent") as "silent" | "trace" | "debug" | "info" | "warn" | "error" | "fatal";

const app = express();
app.use(express.json());

let server: http.Server | null = null;
let sock: ReturnType<typeof makeWASocket> | null = null;
let isConnecting = false;
let currentQR: string | null = null;
let currentPairingCode: string | null = null;

// Garantir que o diretório auth existe
if (!fs.existsSync("./auth")) {
  fs.mkdirSync("./auth", { recursive: true });
}

async function startSocket() {
  if (isConnecting) {
    console.log("⚠️ Conexão já em andamento, ignorando...");
    return;
  }

  isConnecting = true;
  console.log("🚀 Iniciando conexão WhatsApp...");

  try {
    const { state, saveCreds } = await useMultiFileAuthState("./auth");
    const { version } = await fetchLatestBaileysVersion();

    const logger = Pino({ level: LOG_LEVEL });

    sock = makeWASocket({
      version,
      auth: state,
      logger,
      printQRInTerminal: false,
      browser: ["Chrome", "141.0.0", "Windows"],
      syncFullHistory: false,
      retryRequestDelayMs: 2000,
      maxMsgRetryCount: 3,
      connectTimeoutMs: 60000,
      keepAliveIntervalMs: 30000,
    });

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("connection.update", async (u) => {
      const { qr, connection, lastDisconnect } = u;

      if (qr) {
        currentQR = qr;
        console.log("📱 QR Code gerado");
        // QR no terminal
        qrcodeTerminal.generate(qr, { small: true });
        // QR em PNG
        try {
          await QR.toFile("./qr.png", qr, { margin: 2, width: 512 });
          console.log("📷 QR salvo em ./qr.png");
        } catch (error) {
          console.error("❌ Erro ao salvar QR:", error);
        }
      }

      if (connection === "open") {
        console.log("✅ Conectado ao WhatsApp");
        currentQR = null;
        currentPairingCode = null;
        isConnecting = false;
      }

      if (connection === "close") {
        const reason = (lastDisconnect?.error as any)?.output?.statusCode || (lastDisconnect?.error as any)?.status;
        console.log("❌ Desconectou:", reason, lastDisconnect?.error?.message);

        // Limpar estado
        currentQR = null;
        currentPairingCode = null;
        isConnecting = false;

        // Reconectar apenas em casos não fatais
        const shouldReconnect =
          reason !== DisconnectReason.loggedOut &&
          reason !== DisconnectReason.multideviceMismatch &&
          reason !== 401 &&
          reason !== 403 &&
          reason !== 408;

        if (shouldReconnect) {
          console.log("🔁 Tentando reconectar em 5s...");
          setTimeout(() => {
            if (!isConnecting) {
              startSocket();
            }
          }, 5000);
        } else {
          console.log("🛑 Não será feito reconnect automático. Verifique credenciais/banimento.");
        }
      }
    });

  } catch (error) {
    console.error("❌ Erro ao iniciar socket:", error);
    isConnecting = false;
  }
}

/** Endpoints REST **/

// healthcheck
app.get("/status", (_req, res) => {
  res.json({ 
    up: true, 
    connected: !!sock, 
    connecting: isConnecting,
    hasQR: !!currentQR,
    hasPairingCode: !!currentPairingCode,
    time: new Date().toISOString() 
  });
});

// gera Pairing Code
app.get("/pair-code", async (req, res) => {
  try {
    if (!sock) {
      // Iniciar conexão se não estiver ativa
      startSocket();
      return res.status(503).json({ error: "Socket não iniciado ainda, iniciando..." });
    }

    const phone = (req.query.phone as string) || process.env.PAIR_PHONE_E164 || "+5511999999999";
    
    try {
      const code = await sock.requestPairingCode(phone);
      currentPairingCode = code;
      console.log("🔢 Pairing Code:", code);
      res.json({ code });
    } catch (error: any) {
      console.error("❌ Erro ao gerar pairing code:", error);
      res.status(500).json({ error: error?.message || String(error) });
    }
  } catch (e: any) {
    res.status(500).json({ error: e?.message || String(e) });
  }
});

// obtém QR code atual
app.get("/qr-code", (_req, res) => {
  if (currentQR) {
    res.json({ qr: currentQR });
  } else {
    res.status(404).json({ error: "QR Code não disponível" });
  }
});

// envia mensagem de teste
app.post("/send", async (req, res) => {
  try {
    if (!sock) return res.status(503).json({ error: "Socket não iniciado" });
    const { to, text } = req.body as { to: string; text: string };
    if (!to || !text) return res.status(400).json({ error: "Envie JSON { to: \"+3519...@s.whatsapp.net\" , text: \"Olá\" }" });
    const jid = to.includes("@s.whatsapp.net") ? to : `${to}@s.whatsapp.net`;
    const r = await sock.sendMessage(jid, { text });
    res.json({ ok: true, response: r });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || String(e) });
  }
});

// encerra com graça
function setupGracefulShutdown() {
  const shutdown = async (signal: string) => {
    console.log(`\n⚙️ Recebido ${signal}, encerrando...`);
    try {
      if (server) await new Promise<void>((resolve) => server?.close(() => resolve()));
      process.exit(0);
    } catch {
      process.exit(1);
    }
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

async function main() {
  server = app.listen(PORT, async () => {
    console.log(`🚀 WS-Bot rodando em http://localhost:${PORT}`);
    await startSocket();
  });
  setupGracefulShutdown();
}

main().catch((e) => {
  console.error("Erro fatal ao iniciar:", e);
  process.exit(1);
});

