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
```

## Docker
```bash
docker compose up --build -d
```

## Endpoints

- `GET /status` → healthcheck
- `GET /pair-code?phone=+3519XXXXXXXX` → gera Pairing Code
- `POST /send` body: `{ "to": "+3519XXXXXXXX", "text": "Olá" }`

## QR Code

Ao iniciar, se precisar parear com QR, abra o arquivo `./qr.png`.

## Observações importantes

- Não rode em Edge runtime ou ambiente web; este serviço é Node puro.
- Não use polyfills de WebCrypto/WebSocket; o Node fornece o necessário.
- Use `fetchLatestBaileysVersion()` (já implementado) para acompanhar mudanças do WhatsApp Web.

## Integração com Next.js (opcional)

NÃO importe o Baileys no Next.

Crie chamadas HTTP para este serviço:

```typescript
// exemplo em Next server action/route handler com runtime nodejs
export const runtime = "nodejs";

export async function GET() {
  const r = await fetch("http://localhost:3001/status", { cache: "no-store" });
  return new Response(await r.text(), { status: r.status });
}
```

**Pairing code:**
```typescript
const r = await fetch("http://localhost:3001/pair-code?phone=+3519XXXXXXXX");
const data = await r.json(); // { code: "123-456" }
```

**Enviar mensagem:**
```typescript
await fetch("http://localhost:3001/send", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ to: "+3519XXXXXXXX", text: "Olá do Next!" })
});
```

## Solução de problemas

- Se travar no QR: use Pairing Code (menu do WhatsApp: Aparelhos Conectados).
- Se der decodeFrame ou erros de Noise: confirme que está rodando neste serviço, não no Next/Edge.
- Ajuste hora/NTP da máquina. Rede sem proxy MITM.
- Apague `./auth` para refazer pareamento se necessário.

