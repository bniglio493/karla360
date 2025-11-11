Objetivo: Resolver definitivamente o erro de decodeFrame/Noise do Baileys criando um microserviço Node 20+ independente do Next, sem polyfills, com pareamento por QR PNG e por Pairing Code, e endpoints REST para teste. Também gerar Dockerfile + docker-compose e um README com passo a passo.

Ações que você (Cursor) deve executar agora, na ordem:

Criar um novo workspace/pasta chamada ws-bot (ou usar a pasta atual).

Gerar os arquivos abaixo exatamente com o conteúdo especificado.

Rodar npm install com as dependências.

Mostrar no terminal o comando de inicialização.

Não usar nenhum polyfill web; este serviço roda somente em Node.

1) package.json

Crie o arquivo package.json com:

{
  "name": "ws-bot",
  "version": "1.0.0",
  "description": "Microserviço Node para WhatsApp via Baileys (sem polyfills, QR PNG + Pairing Code)",
  "main": "dist/index.js",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "start": "node dist/index.js",
    "build": "tsc -p tsconfig.json",
    "clean": "rimraf dist auth qr.png",
    "lint": "eslint . --ext .ts"
  },
  "dependencies": {
    "@whiskeysockets/baileys": "^6.6.0",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "pino": "^9.3.2",
    "qrcode": "^1.5.4",
    "qrcode-terminal": "^0.12.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/node": "^22.5.4",
    "eslint": "^9.11.0",
    "rimraf": "^6.0.1",
    "ts-node": "^10.9.2",
    "tsx": "^4.19.1",
    "typescript": "^5.6.3"
  },
  "engines": {
    "node": ">=20.0.0"
  }
}

2) tsconfig.json

Crie:

{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "Bundler",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true
  },
  "include": ["src"]
}

3) .env.example

Crie:

PORT=3001
PAIR_PHONE_E164=+3519XXXXXXXX   # opcional: seu telefone para pairing code
LOG_LEVEL=silent                # pino: trace|debug|info|warn|error|fatal|silent


Também crie um .env copiando .env.example e ajuste se quiser.

4) .gitignore

Crie:

node_modules
dist
auth
qr.png
.env

5) src/index.ts

Crie o microserviço sem polyfills, com QR em PNG + Pairing Code e endpoints REST:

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

const PORT = Number(process.env.PORT || 3001);
const LOG_LEVEL = (process.env.LOG_LEVEL || "silent") as "silent" | "trace" | "debug" | "info" | "warn" | "error" | "fatal";

const app = express();
app.use(express.json());

let server: http.Server | null = null;
let sock: ReturnType<typeof makeWASocket> | null = null;

async function startSocket() {
  const { state, saveCreds } = await useMultiFileAuthState("./auth");
  const { version } = await fetchLatestBaileysVersion();

  const logger = Pino({ level: LOG_LEVEL });

  sock = makeWASocket({
    version,
    auth: state,
    logger,
    printQRInTerminal: false,
    browser: ["Chrome", "141.0.0", "Windows"],
    syncFullHistory: false
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (u) => {
    const { qr, connection, lastDisconnect } = u;

    if (qr) {
      // QR no terminal
      qrcodeTerminal.generate(qr, { small: true });
      // QR em PNG
      await QR.toFile("./qr.png", qr, { margin: 2, width: 512 });
      console.log("📷 QR salvo em ./qr.png — abra o arquivo e escaneie no WhatsApp > Aparelhos Conectados");
    }

    if (connection === "open") {
      console.log("✅ Conectado ao WhatsApp");
    }

    if (connection === "close") {
      const reason = (lastDisconnect?.error as any)?.output?.statusCode || (lastDisconnect?.error as any)?.status;
      console.log("❌ Desconectou:", reason, lastDisconnect?.error?.message);

      // reconectar em casos não fatais
      const shouldReconnect =
        reason !== DisconnectReason.loggedOut &&
        reason !== DisconnectReason.multideviceMismatch &&
        reason !== 401 &&
        reason !== 403;

      if (shouldReconnect) {
        console.log("🔁 Tentando reconectar em 3s...");
        setTimeout(startSocket, 3000);
      } else {
        console.log("🛑 Não será feito reconnect automático. Verifique credenciais/banimento.");
      }
    }
  });
}

/** Endpoints REST **/

// healthcheck
app.get("/status", (_req, res) => {
  res.json({ up: true, connected: !!sock, time: new Date().toISOString() });
});

// gera Pairing Code (no celular: WhatsApp > Aparelhos Conectados > Conectar com código)
app.get("/pair-code", async (req, res) => {
  try {
    if (!sock) return res.status(503).json({ error: "Socket não iniciado ainda" });
    const phone = (req.query.phone as string) || process.env.PAIR_PHONE_E164 || "";
    if (!phone) return res.status(400).json({ error: "Informe ?phone=+3519XXXXXXXX ou defina PAIR_PHONE_E164 no .env" });
    const code = await sock.requestPairingCode(phone);
    console.log("🔢 Pairing Code:", code);
    res.json({ code });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || String(e) });
  }
});

// envia mensagem de teste (depois de conectado)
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

6) Dockerfile

Crie:

# Dockerfile para rodar Baileys em Node puro (sem polyfills)
FROM node:20-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
COPY .env ./.env

RUN npm run build

EXPOSE 3001
CMD ["node", "dist/index.js"]

7) docker-compose.yml

Crie:

services:
  ws-bot:
    build: .
    container_name: ws-bot
    restart: unless-stopped
    ports:
      - "3001:3001"
    environment:
      - PORT=3001
      - LOG_LEVEL=silent
      - PAIR_PHONE_E164=${PAIR_PHONE_E164}
    volumes:
      - ./auth:/app/auth
      - ./.env:/app/.env:ro


Observação: o volume ./auth garante que suas credenciais permaneçam persistidas entre reinícios.

8) README.md

Crie um guia enxuto:

# WS-Bot (Baileys Node Service)

Microserviço Node 20+ para WhatsApp via Baileys. Sem polyfills. Suporta **QR PNG** e **Pairing Code**.

## Requisitos
- Node >= 20 (recomendado)
- Porta 3001 livre

## Instalação
```bash
npm ci
cp .env.example .env  # editar se desejar
npm run dev           # desenvolvimento com tsx
# ou
npm run build && npm start

Docker
docker compose up --build -d

Endpoints

GET /status → healthcheck

GET /pair-code?phone=+3519XXXXXXXX → gera Pairing Code

POST /send body: { "to": "+3519XXXXXXXX", "text": "Olá" }

QR Code

Ao iniciar, se precisar parear com QR, abra o arquivo ./qr.png.

Observações importantes

Não rode em Edge runtime ou ambiente web; este serviço é Node puro.

Não use polyfills de WebCrypto/WebSocket; o Node fornece o necessário.

Use fetchLatestBaileysVersion() (já implementado) para acompanhar mudanças do WhatsApp Web.

Integração com Next.js (opcional)

NÃO importe o Baileys no Next.

Crie chamadas HTTP para este serviço:

// exemplo em Next server action/route handler com runtime nodejs
export const runtime = "nodejs";

export async function GET() {
  const r = await fetch("http://localhost:3001/status", { cache: "no-store" });
  return new Response(await r.text(), { status: r.status });
}


Pairing code:

const r = await fetch("http://localhost:3001/pair-code?phone=+3519XXXXXXXX");
const data = await r.json(); // { code: "123-456" }


Enviar mensagem:

await fetch("http://localhost:3001/send", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ to: "+3519XXXXXXXX", text: "Olá do Next!" })
});

Solução de problemas

Se travar no QR: use Pairing Code (menu do WhatsApp: Aparelhos Conectados).

Se der decodeFrame ou erros de Noise: confirme que está rodando neste serviço, não no Next/Edge.

Ajuste hora/NTP da máquina. Rede sem proxy MITM.

Apague ./auth para refazer pareamento se necessário.


---

### 9) Instalar dependências
Execute no terminal do Cursor:

```bash
npm ci


(Se houver erro de rede, use npm i.)

10) Rodar em desenvolvimento

Execute:

npm run dev


Se aparecer um QR no terminal e um qr.png for gerado, escaneie.

Alternativamente, visite http://localhost:3001/pair-code?phone=+3519XXXXXXXX e faça o pareamento por código no celular (WhatsApp → Aparelhos Conectados → Conectar com código).

11) (Opcional) Rodar com Docker
docker compose up --build -d


Verifique http://localhost:3001/status.

Notas finais (para você, Bruno)

Isso isola o Baileys em Node puro e mata a causa do decodeFrame (Edge/polyfill).

Use Pairing Code como padrão; só use QR se quiser.

Suas credenciais ficam em ./auth. Faça backup se for migrar.

Se quiser, depois eu te mando também:

endpoint de upload de qr.png via web,

multi-sessão (múltiplos diretórios auth),

logs com pino-pretty,

e rate limiting.

O ChatGPT pode cometer erros. Confira informações importantes. Consulte as Preferências de cookies.

