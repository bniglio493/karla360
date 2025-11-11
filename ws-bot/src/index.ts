import "dotenv/config";
import express from "express";
import makeWASocket, {
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
  downloadMediaMessage
} from "@whiskeysockets/baileys";
import Pino from "pino";
import QR from "qrcode";
import qrcodeTerminal from "qrcode-terminal";
import fs from "fs";
import path from "path";
import { WebSocketServer } from "ws";
import { createServer } from "http";
import { proto } from "@whiskeysockets/baileys";
import { createClient } from "@supabase/supabase-js";
import { spawn } from "child_process";
import { tmpdir } from "os";

// Cliente Supabase para upload de mídias e contexto multi-tenant
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || 'http://localhost:54321',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

type AgentContext = {
  agentId: string;
  organizationId: string;
  userId: string | null;
  phoneNumber?: string | null;
};

let cachedAgentContext: AgentContext | null = null;
let cachedAgentContextExpiresAt = 0;

const APP_BASE_URL = process.env.APP_BASE_URL || "http://localhost:3000";

async function resolveActiveAgentContext(force = false): Promise<AgentContext | null> {
  try {
    const now = Date.now();
    if (!force && cachedAgentContext && now < cachedAgentContextExpiresAt) {
      return cachedAgentContext;
    }

    const { data, error } = await supabase
      .from('ai_agent_channels')
      .select(`
        agent_id,
        is_active,
        config,
        ai_agents!inner(
          id,
          organization_id,
          user_id,
          is_active
        )
      `)
      .eq('channel_type', 'WHATSAPP_WEB' as any)
      .eq('is_active', true)
      .eq('ai_agents.is_active', true)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.warn('⚠️  [WS-BOT] Erro ao buscar contexto do agente ativo:', error);
      if (!force && cachedAgentContext) {
        return cachedAgentContext;
      }
      cachedAgentContext = null;
      cachedAgentContextExpiresAt = now + 5_000;
      return null;
    }

    if (!data || !data.ai_agents) {
      console.warn('⚠️  [WS-BOT] Nenhum agente ativo encontrado para WhatsApp Web.');
      cachedAgentContext = null;
      cachedAgentContextExpiresAt = now + 5_000;
      return null;
    }

    const agentInfo = Array.isArray(data.ai_agents) ? data.ai_agents[0] : data.ai_agents;

    if (!agentInfo) {
      console.warn('⚠️  [WS-BOT] Dados do agente ativo vieram vazios.');
      cachedAgentContext = null;
      cachedAgentContextExpiresAt = now + 5_000;
      return null;
    }

    cachedAgentContext = {
      agentId: data.agent_id,
      organizationId: agentInfo.organization_id,
      userId: agentInfo.user_id,
      phoneNumber: (data.config as any)?.phoneNumber || (data.config as any)?.phone_number || null
    };
    cachedAgentContextExpiresAt = now + 30_000;
    return cachedAgentContext;
  } catch (err) {
    console.error('❌ [WS-BOT] Falha inesperada ao resolver contexto do agente:', err);
    if (!force && cachedAgentContext) {
      return cachedAgentContext;
    }
    cachedAgentContext = null;
    cachedAgentContextExpiresAt = Date.now() + 5_000;
    return null;
  }
}

const PORT = Number(process.env.PORT || 8080);
const LOG_LEVEL = (process.env.LOG_LEVEL || "info") as any;

async function getAgentConfig(agentId: string) {
  try {
    const { data, error } = await supabase
      .from('ai_agents')
      .select('id, auto_respond, auto_qualify, organization_id, user_id')
      .eq('id', agentId)
      .maybeSingle();

    if (error) {
      logger.warn({ err: error }, 'Falha ao buscar agente para auto respond');
      return null;
    }

    return data;
  } catch (err) {
    logger.error({ err }, 'Erro inesperado ao obter agente');
    return null;
  }
}

async function getContactIdByPhone(phone: string, organizationId?: string | null) {
  try {
    if (!organizationId) return null;
    const { data, error } = await supabase
      .from('contacts')
      .select('id')
      .eq('phone', phone)
      .eq('organization_id', organizationId)
      .maybeSingle();

    if (error) {
      logger.warn({ err: error }, 'Falha ao buscar contato para auto respond');
      return null;
    }

    return data?.id ?? null;
  } catch (err) {
    logger.error({ err }, 'Erro inesperado ao obter contato');
    return null;
  }
}

async function generateAutoResponse(agentId: string, payload: { message: string; contactId?: string | null; leadId?: string | null; conversationHistory?: any[] }) {
  try {
    const response = await fetch(`${APP_BASE_URL}/api/ai-agents/${agentId}/test-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: payload.message,
        contactId: payload.contactId ?? null,
        leadId: payload.leadId ?? null,
        conversationHistory: payload.conversationHistory ?? []
      })
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      logger.warn({ agentId, status: response.status, errorText }, 'Falha ao chamar test-chat para auto respond');
      return null;
    }

    const data = await response.json().catch(() => null);
    if (!data?.response) {
      return null;
    }

    return String(data.response).trim();
  } catch (err) {
    logger.error({ err }, 'Erro inesperado ao gerar resposta da IA');
    return null;
  }
}

async function saveOutboundMessage({
  externalId,
  phoneNumber,
  body,
  agentId,
  organizationId,
}: {
  externalId: string;
  phoneNumber: string;
  body: string;
  agentId?: string | null;
  organizationId?: string | null;
}) {
  try {
    await fetch('http://localhost:3000/api/messages/ingest', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(organizationId ? { 'x-organization-id': organizationId } : {})
      },
      body: JSON.stringify({
        external_id: externalId,
        contact_phone: phoneNumber,
        body,
        direction: 'out',
        channel: 'whatsapp',
        message_type: 'text',
        ...(agentId ? { agent_id: agentId } : {}),
        ...(organizationId ? { organization_id: organizationId } : {})
      })
    });
  } catch (err) {
    logger.warn({ err }, 'Falha ao registrar mensagem de saída');
  }
}

// Função para extrair conteúdo de diferentes tipos de mensagem
function unwrapMessage(msg: proto.IMessage): proto.IMessage {
  // Desembrulhar containers comuns do WhatsApp
  // ephemeralMessage, viewOnceMessage(V2), documentWithCaptionMessage, etc
  let current: any = msg;
  // viewOnceMessage / viewOnceMessageV2
  if (current.viewOnceMessage?.message) current = current.viewOnceMessage.message;
  if (current.viewOnceMessageV2?.message) current = current.viewOnceMessageV2.message;
  if (current.viewOnceMessageV2Extension?.message) current = current.viewOnceMessageV2Extension.message;
  // ephemeralMessage
  if (current.ephemeralMessage?.message) current = current.ephemeralMessage.message;
  // documentWithCaptionMessage encapsula document + caption
  if (current.documentWithCaptionMessage?.message) current = current.documentWithCaptionMessage.message;
  return current as proto.IMessage;
}

function extractMessageContent(messageIn: proto.IMessage) {
  const message = unwrapMessage(messageIn);
  let content = '';
  let messageType = 'text';
  let mediaInfo: any = null;

  // Mensagem de texto
  if (message.conversation) {
    content = message.conversation;
    messageType = 'text';
  }
  // Mensagem de texto estendida
  else if (message.extendedTextMessage) {
    content = message.extendedTextMessage.text || '';
    messageType = 'text';
    if (message.extendedTextMessage.contextInfo?.quotedMessage) {
      content = `[Respondendo] ${content}`;
    }
  }
  // Imagem
  else if (message.imageMessage) {
    const img = message.imageMessage;
    content = img.caption ? `[Imagem] ${img.caption}` : `[Imagem]`;
    messageType = 'image';
    mediaInfo = {
      mimetype: img.mimetype || 'image/jpeg',
      fileLength: img.fileLength,
      url: img.url,
      mediaKey: img.mediaKey ? Buffer.from(img.mediaKey).toString('base64') : null,
      thumbnail: img.jpegThumbnail ? `data:image/jpeg;base64,${Buffer.from(img.jpegThumbnail).toString('base64')}` : undefined
    };
  }
  // Vídeo
  else if (message.videoMessage) {
    const vid = message.videoMessage;
    content = vid.caption ? `[Vídeo] ${vid.caption}` : `[Vídeo]`;
    messageType = 'video';
    mediaInfo = {
      mimetype: vid.mimetype || 'video/mp4',
      fileLength: vid.fileLength,
      url: vid.url,
      mediaKey: vid.mediaKey ? Buffer.from(vid.mediaKey).toString('base64') : null,
      seconds: vid.seconds,
      thumbnail: vid.jpegThumbnail ? `data:image/jpeg;base64,${Buffer.from(vid.jpegThumbnail).toString('base64')}` : undefined
    };
  }
  // Documento
  else if (message.documentMessage) {
    const doc = message.documentMessage;
    content = `[Documento] ${doc.fileName || 'Documento sem nome'}`;
    messageType = 'document';
    mediaInfo = {
      mimetype: doc.mimetype || 'application/octet-stream',
      fileLength: doc.fileLength,
      fileName: doc.fileName,
      url: doc.url,
      mediaKey: doc.mediaKey ? Buffer.from(doc.mediaKey).toString('base64') : null
    };
  }
  // Áudio/Voice
  else if (message.audioMessage) {
    const audio = message.audioMessage;
    content = `[Áudio] ${audio.ptt ? 'Mensagem de voz' : 'Áudio'}`;
    messageType = audio.ptt ? 'voice' : 'audio';
    mediaInfo = {
      mimetype: audio.mimetype || 'audio/ogg',
      fileLength: audio.fileLength,
      url: audio.url,
      mediaKey: audio.mediaKey ? Buffer.from(audio.mediaKey).toString('base64') : null,
      seconds: audio.seconds
    };
  }
  // Sticker
  else if (message.stickerMessage) {
    content = '[Sticker]';
    messageType = 'sticker';
    mediaInfo = {
      mimetype: message.stickerMessage.mimetype || 'image/webp',
      fileLength: message.stickerMessage.fileLength,
      url: message.stickerMessage.url,
      mediaKey: message.stickerMessage.mediaKey ? Buffer.from(message.stickerMessage.mediaKey).toString('base64') : null
    };
  }
  // Localização
  else if (message.locationMessage) {
    const loc = message.locationMessage;
    content = `[Localização] ${loc.degreesLatitude}, ${loc.degreesLongitude}`;
    messageType = 'location';
    mediaInfo = {
      latitude: loc.degreesLatitude,
      longitude: loc.degreesLongitude,
      name: loc.name,
      address: loc.address
    };
  }
  // Contato
  else if (message.contactMessage) {
    const contact = message.contactMessage;
    content = `[Contato] ${contact.displayName || 'Contato'}`;
    messageType = 'contact';
    mediaInfo = {
      displayName: contact.displayName,
      vcard: contact.vcard
    };
  }
  // Lista/Lista de seleção
  else if (message.listMessage) {
    content = `[Lista] ${message.listMessage.description || 'Lista de opções'}`;
    messageType = 'list';
    mediaInfo = {
      description: message.listMessage.description,
      buttonText: message.listMessage.buttonText,
      sections: message.listMessage.sections
    };
  }
  // Botão/Lista de botões
  else if (message.buttonsMessage) {
    content = `[Botões] ${message.buttonsMessage.contentText || 'Mensagem com botões'}`;
    messageType = 'buttons';
    mediaInfo = {
      contentText: message.buttonsMessage.contentText,
      buttons: message.buttonsMessage.buttons
    };
  }
  // Reação
  else if (message.reactionMessage) {
    content = `[Reação] ${message.reactionMessage.text}`;
    messageType = 'reaction';
    mediaInfo = {
      text: message.reactionMessage.text,
      key: message.reactionMessage.key
    };
  }
  // Mensagem não reconhecida
  else {
    const messageKeys = Object.keys(message);
    content = `[Mensagem não suportada: ${messageKeys[0] || 'desconhecido'}]`;
    messageType = 'unknown';
    mediaInfo = { originalType: messageKeys[0] };
  }

  return { content, messageType, mediaInfo };
}

// --------- Funções de mídia ----------

/**
 * Upload de mídia para o Supabase Storage
 */
async function uploadMediaToSupabase(
  organizationId: string,
  messageExternalId: string,
  mediaType: 'image' | 'video' | 'document' | 'audio',
  buffer: Buffer,
  mimeType: string
): Promise<{ storage_path?: string; public_url?: string } | null> {
  try {
    // Determinar extensão baseado no MIME type
    const extension = getFileExtensionFromMime(mimeType);
    
    // Construir caminho no storage: images/{org_id}/{message_id}.jpg
    const storagePath = `${mediaType}s/${organizationId}/${messageExternalId}${extension}`;
    
    console.log('📤 Uploading media to Supabase:', {
      storagePath,
      size: buffer.length,
      mimeType,
      mediaType
    });

    // Upload para o Supabase Storage
    const { data, error } = await supabase.storage
      .from('messages')
      .upload(storagePath, buffer, {
        contentType: mimeType,
        upsert: true,
        cacheControl: '3600'
      });

    if (error) {
      console.error('❌ Erro ao fazer upload da mídia:', error);
      return null;
    }

    // Obter URL pública
    const { data: publicUrlData } = supabase.storage
      .from('messages')
      .getPublicUrl(storagePath);

    // Corrigir localhost para 127.0.0.1 para evitar problemas de CORS
    const publicUrl = publicUrlData.publicUrl.replace('localhost', '127.0.0.1');

    console.log('✅ Media uploaded successfully:', {
      storagePath: data.path,
      publicUrl: publicUrl
    });

    return {
      storage_path: storagePath,
      public_url: publicUrl
    };
  } catch (error: any) {
    console.error('❌ Erro ao fazer upload da mídia:', error);
    return null;
  }
}

/**
 * Utilitário: determinar extensão do arquivo baseado no MIME type
 */
function getFileExtensionFromMime(mimeType: string): string {
  const mimeToExt: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'video/mp4': '.mp4',
    'video/mpeg': '.mpeg',
    'video/quicktime': '.mov',
    'video/avi': '.avi',
    'video/webm': '.webm',
    'audio/ogg': '.ogg',
    'audio/mp3': '.mp3',
    'audio/mpeg': '.mp3',
    'audio/wav': '.wav',
    'audio/m4a': '.m4a',
    'application/pdf': '.pdf',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/vnd.ms-excel': '.xls',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
    'text/plain': '.txt',
    'application/zip': '.zip',
    'application/x-rar-compressed': '.rar'
  };

  return mimeToExt[mimeType] || '';
}

/**
 * Determinar tipo de mídia baseado no MIME type
 */
function getMediaTypeFromMime(mimeType: string): 'image' | 'video' | 'document' | 'audio' {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  return 'document';
}

// --------- Estado e config de robustez ----------
type ConnState = "idle" | "connecting" | "open" | "closed" | "blocked";
let state: ConnState = "idle";
let sock: ReturnType<typeof makeWASocket> | null = null;
let lastError: string | null = null;
let lastQRBase64: string | null = null;
let lastPairCode: string | null = null;

let backoffAttempts = 0;
const MIN_BACKOFF_MS = 1000;   // 1s
const MAX_BACKOFF_MS = 20000;  // 20s
const QR_TIMEOUT_MS   = 25000; // 25s: se não gerar QR nesse tempo, aborta e reinicia
const CONNECT_GUARD_MS = 60000; // 60s: se ficar "connecting" por mais que isso, reinicia
const CIRCUIT_OPEN_MS = 60000;  // 60s: se cair em erro fatal/401, abre circuito por 1 min

let circuitOpenUntil = 0; // timestamp epoch ms; enquanto > now, bloqueia tentativas

// --------- WebSocket ----------
let wss: WebSocketServer | null = null;
const connectedClients = new Set<any>();

// --------- Logger ----------
const logger = Pino({ level: LOG_LEVEL });

// --------- Helpers ----------
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
const now = () => Date.now();
const circuitOpen = () => now() < circuitOpenUntil;
const openCircuit = (ms: number) => { circuitOpenUntil = now() + ms; state = "blocked"; };

// --------- WebSocket Helpers ----------
function broadcastToClients(message: any) {
  const messageStr = JSON.stringify(message);
  connectedClients.forEach(client => {
    if (client.readyState === 1) { // WebSocket.OPEN
      try {
        client.send(messageStr);
      } catch (error) {
        logger.error({ error }, "Erro ao enviar mensagem WebSocket");
        connectedClients.delete(client);
      }
    }
  });
}

function setupWebSocket(server: any) {
  wss = new WebSocketServer({ server, path: "/stream" });
  
  wss.on("connection", (ws) => {
    logger.info("Cliente WebSocket conectado");
    connectedClients.add(ws);
    
    // Enviar status atual
    ws.send(JSON.stringify({
      type: "status",
      data: {
        state,
        isConnected: state === "open",
        hasQR: !!lastQRBase64,
        hasPairCode: !!lastPairCode,
        lastError
      }
    }));
    
    // Se já temos QR, enviar
    if (lastQRBase64) {
      ws.send(JSON.stringify({
        type: "qr",
        data: lastQRBase64
      }));
    }
    
    ws.on("close", () => {
      logger.info("Cliente WebSocket desconectado");
      connectedClients.delete(ws);
    });
    
    ws.on("error", (error) => {
      logger.error({ error }, "Erro WebSocket cliente");
      connectedClients.delete(ws);
    });
    
    ws.on("message", (data) => {
      try {
        const message = JSON.parse(data.toString());
        handleWebSocketMessage(message, ws);
      } catch (error) {
        logger.error({ error }, "Erro ao processar mensagem WebSocket");
      }
    });
  });
}

function handleWebSocketMessage(message: any, ws: any) {
  switch (message.action) {
    case "request-qr":
      logger.info("Cliente solicitou QR Code");
      if (state === "open") {
        ws.send(JSON.stringify({
          type: "error",
          message: "Já conectado, QR não é necessário"
        }));
      } else if (lastQRBase64) {
        // Enviar QR existente
        ws.send(JSON.stringify({
          type: "qr",
          data: lastQRBase64
        }));
      } else {
        // Força nova geração de QR
        lastQRBase64 = null;
        if (state !== "connecting") {
          startSocket();
        }
        ws.send(JSON.stringify({
          type: "status",
          data: { message: "Gerando QR Code..." }
        }));
      }
      break;
      
    case "refresh-qr":
      logger.info("Cliente solicitou novo QR Code");
      if (state === "open") {
        ws.send(JSON.stringify({
          type: "error",
          message: "Já conectado, QR não é necessário"
        }));
      } else {
        // Força nova geração de QR
        lastQRBase64 = null;
        if (state !== "connecting") {
          startSocket();
        }
        ws.send(JSON.stringify({
          type: "status",
          data: { message: "Gerando novo QR Code..." }
        }));
      }
      break;
      
    case "get-status":
      ws.send(JSON.stringify({
        type: "status",
        data: {
          state,
          isConnected: state === "open",
          hasQR: !!lastQRBase64,
          hasPairCode: !!lastPairCode,
          lastError
        }
      }));
      break;
      
    default:
      logger.warn({ action: message.action }, "Ação WebSocket não reconhecida");
  }
}

async function exponentialBackoffDelay() {
  const pow = Math.min(backoffAttempts, 6);
  const base = MIN_BACKOFF_MS * Math.pow(2, pow);
  const jitter = Math.floor(Math.random() * 500);
  const wait = Math.min(base + jitter, MAX_BACKOFF_MS);
  logger.warn({ backoffAttempts, wait }, "Backoff antes de reconectar");
  await sleep(wait);
}

// --------- Core: iniciar socket com guardas ----------
let connectAbortController: AbortController | null = null;
// Cache simples de mensagens recentes por ID para suportar replies nativos
const recentMessagesById = new Map<string, any>();
const RECENT_CACHE_MAX = 500;
function cacheMessageById(msg: any) {
  try {
    const id = msg?.key?.id;
    if (!id) return;
    recentMessagesById.set(id, msg);
    if (recentMessagesById.size > RECENT_CACHE_MAX) {
      const firstKey = recentMessagesById.keys().next().value;
      if (firstKey) recentMessagesById.delete(firstKey);
    }
  } catch {}
}

async function tryBroadcast(path: string, payload: any) {
  const bases = [
    process.env.APP_BASE_URL || 'http://localhost:3000',
    'http://localhost:3001'
  ];
  let lastErr: any = null;
  for (const base of bases) {
    try {
      const r = await fetch(`${base}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (r.ok) return await r.json();
      lastErr = await r.text();
    } catch (e: any) {
      lastErr = e?.message || String(e);
    }
  }
  throw new Error(`Broadcast falhou: ${String(lastErr)}`);
}

async function startSocket() {
  if (circuitOpen()) {
    lastError = "Circuit breaker ativo; aguardando janela para nova tentativa.";
    logger.warn(lastError);
    return;
  }
  if (state === "connecting" || state === "open") {
    logger.info("Ignorando start: já conectando/conectado");
    return;
  }

  state = "connecting";
  lastQRBase64 = null;
  lastPairCode = null;
  lastError = null;
  backoffAttempts = Math.max(0, backoffAttempts); // mantém contagem

  const connectStartedAt = Date.now();
  connectAbortController = new AbortController();

  try {
    const { state: authState, saveCreds } = await useMultiFileAuthState("./auth");
    const { version } = await fetchLatestBaileysVersion();

    const _sock = makeWASocket({
      version,
      auth: authState,
      logger,
      printQRInTerminal: false,
      browser: ["Chrome", "141.0.0", "Windows"],
      syncFullHistory: false,
      markOnlineOnConnect: true,
      generateHighQualityLinkPreview: true,
      getMessage: async (key) => {
        return {
          conversation: "Mensagem processada"
        };
      }
    });

    sock = _sock;

    let qrTimer: NodeJS.Timeout | null = setTimeout(() => {
      lastError = "Timeout para geração de QR";
      logger.error(lastError);
      try { _sock.end(undefined); } catch {}
    }, QR_TIMEOUT_MS);

    let connectGuard: NodeJS.Timeout | null = setTimeout(() => {
      lastError = "Tempo máximo de conexão excedido";
      logger.error(lastError);
      try { _sock.end(undefined); } catch {}
    }, CONNECT_GUARD_MS);

    _sock.ev.on("creds.update", saveCreds);

    // Debug: Log de todos os eventos
    _sock.ev.on("connection.update", (update) => {
      console.log('🔗 Connection update:', update);
    });

    _sock.ev.on("messages.upsert", (update) => {
      console.log('📨 Messages upsert event:', {
        type: update.type,
        messagesCount: update.messages?.length || 0,
        hasMessages: !!update.messages
      });
    });

    // Processar mensagens recebidas
    _sock.ev.on("messages.upsert", async (messageUpdate) => {
      console.log('🔔 Evento messages.upsert disparado:', {
        type: messageUpdate.type,
        messagesCount: messageUpdate.messages?.length || 0
      });
      
      const { messages, type } = messageUpdate;
      
      // Processar 'notify' (entrantes) e 'append' (saídas confirmadas)
      if (type !== 'notify' && type !== 'append') {
        console.log('⚠️ Tipo de mensagem não suportado:', type);
        return;
      }

      console.log('📨 Processando', messages.length, 'mensagens REAIS...', 'type:', type);
      
      for (const message of messages) {
        // Guardar no cache para permitir replies nativos (quoted)
        cacheMessageById(message);
        console.log('📝 Analisando mensagem:', {
          fromMe: message.key.fromMe,
          hasMessage: !!message.message,
          remoteJid: message.key.remoteJid,
          messageType: message.message ? Object.keys(message.message)[0] : 'none'
        });
        
        // 1) Reações: enviar como update da mensagem alvo (não criar nova)
        if (message.message?.reactionMessage) {
          try {
            const phoneNumber = (message.key.remoteJid || '').replace('@s.whatsapp.net', '');
            const targetId = message.message.reactionMessage.key?.id || '';
            const emoji = message.message.reactionMessage.text || '';
            const fromMe = !!message.message.reactionMessage.key?.fromMe;
            const agentContext = await resolveActiveAgentContext();

            if (targetId && phoneNumber) {
              await tryBroadcast('/api/inbox/broadcast', {
                event_type: 'reaction',
                external_id: `reaction-${Date.now()}`,
                contact_phone: phoneNumber,
                direction: message.key.fromMe ? 'out' : 'in',
                body: emoji,
                channel: 'whatsapp',
                message_type: 'reaction',
                media_info: { emoji, target_external_id: targetId, fromMe },
                target_external_id: targetId,
                agent_id: agentContext?.agentId,
                organization_id: agentContext?.organizationId
              });
            }
          } catch (e) {
            console.error('❌ Erro ao broadcast de reação:', e);
          }
          continue; // não processar como nova mensagem
        }
        
        if (message.message) {
          console.log('🔍 Analisando mensagem recebida:', {
            from: message.key.remoteJid,
            messageType: message.message ? Object.keys(message.message)[0] : 'none',
            isGroup: message.key.remoteJid?.includes('@g.us'),
            isNewsletter: message.key.remoteJid?.includes('@newsletter'),
            isBroadcast: message.key.remoteJid?.includes('@broadcast'),
            isIndividual: message.key.remoteJid?.includes('@s.whatsapp.net')
          });
          
          // Pular mensagens de grupos, newsletters e outros tipos não individuais
          if (message.key.remoteJid?.includes('@g.us') || 
              message.key.remoteJid?.includes('@newsletter') ||
              message.key.remoteJid?.includes('@broadcast')) {
            console.log('⚠️ Mensagem de grupo/newsletter, pulando:', {
              from: message.key.remoteJid,
              messageType: message.message ? Object.keys(message.message)[0] : 'none'
            });
            return;
          }
          
          // Só processar mensagens individuais (@s.whatsapp.net)
          if (!message.key.remoteJid?.includes('@s.whatsapp.net')) {
            console.log('⚠️ Mensagem não individual, pulando:', {
              from: message.key.remoteJid,
              messageType: message.message ? Object.keys(message.message)[0] : 'none'
            });
            return;
          }
          
          const phoneNumber = message.key.remoteJid.replace('@s.whatsapp.net', '');
          const pushName = (message as any).pushName || null;

          const agentContext = await resolveActiveAgentContext();
          if (!agentContext) {
            console.warn('⚠️  [WS-BOT] Nenhum agente ativo resolvido; mensagens serão processadas com organização padrão (risco de inconsistência).');
          }
          
          // Tentar buscar foto do perfil
          let contactAvatarUrl: string | undefined = undefined;
          if (sock && !message.key.fromMe) {
            try {
              const profilePicture = await sock.profilePictureUrl(message.key.remoteJid);
              if (profilePicture) {
                contactAvatarUrl = profilePicture;
                console.log('✅ Foto do perfil encontrada:', contactAvatarUrl);
              }
            } catch (error) {
              // Foto não disponível ou erro ao buscar (normal em contatos sem foto ou privacidade)
              console.log('⚠️ Foto do perfil não disponível ou privada');
            }
          }
          
          console.log('✅ Mensagem individual detectada, processando:', {
            from: message.key.remoteJid,
            phone: phoneNumber,
            pushName: pushName,
            avatar: contactAvatarUrl ? 'Sim' : 'Não',
            messageType: message.message ? Object.keys(message.message)[0] : 'none'
          });
          
          // Extrair conteúdo baseado no tipo de mensagem
          const { content, messageType, mediaInfo } = extractMessageContent(message.message);
          // Extrair quoted info se existir
          const quotedCtx = (message.message?.extendedTextMessage?.contextInfo) || undefined;
          const quotedId = quotedCtx?.stanzaId as (string | undefined);
          let quotedText: string | undefined = undefined;
          try {
            const qm: any = quotedCtx?.quotedMessage;
            if (qm) {
              quotedText = qm.conversation || qm.extendedTextMessage?.text || qm.imageMessage?.caption || qm.videoMessage?.caption || undefined;
            }
          } catch {}
          
          console.log('📝 Conteúdo extraído:', {
            content: content,
            messageType: messageType,
            mediaInfo: mediaInfo,
            hasUrl: !!mediaInfo?.url
          });
          
          // Pular mensagens de tipo desconhecido/não suportado
          if (messageType === 'unknown') {
            console.log('⚠️ Mensagem de tipo não suportado, pulando:', {
              from: message.key.remoteJid,
              phone: phoneNumber,
              content: content,
              originalMessage: message.message
            });
            return;
          }
          
          // Pular apenas mensagens de texto sem conteúdo, mas permitir mídias
          if (messageType === 'text' && (!content || content.trim() === '')) {
            console.log('⚠️ Mensagem de texto sem conteúdo válido, pulando:', {
              from: message.key.remoteJid,
              phone: phoneNumber,
              messageType: messageType,
              originalMessage: message.message
            });
            return;
          }
          
          // Converter timestamp do WhatsApp (segundos) para milissegundos
          const tsRaw: any = (message as any)?.messageTimestamp;
          let timestamp = Date.now();
          if (typeof tsRaw === 'number') timestamp = tsRaw * 1000;
          else if (typeof tsRaw === 'string') {
            const n = Number(tsRaw); timestamp = isNaN(n) ? Date.now() : n * 1000;
          } else if (typeof tsRaw === 'object' && (typeof tsRaw.low !== 'undefined' || typeof tsRaw.high !== 'undefined')) {
            const low = Number(tsRaw.low ?? 0); const high = Number(tsRaw.high ?? 0);
            const seconds = high ? high * Math.pow(2,32) + low : low; timestamp = isNaN(seconds) ? Date.now() : seconds * 1000;
          }
          
          console.log('📨 MENSAGEM REAL RECEBIDA:', {
            from: message.key.remoteJid,
            phone: phoneNumber,
            pushName: (message as any).pushName,
            content: content,
            messageType: messageType,
            mediaInfo: mediaInfo,
            timestamp: timestamp,
            isReal: true
          });
          
          // Salvar via nova API de ingestão
          try {
            const external_id = message.key.id || `wa-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            const fromMe = !!message.key.fromMe;
            
            // ============================================
            // NOVO: DOWNLOAD E UPLOAD DE MÍDIAS RECEBIDAS
            // ============================================
            if (mediaInfo && mediaInfo.url && !fromMe) {
              const mediaTypes = ['image', 'video', 'document', 'audio', 'voice', 'sticker'];
              if (mediaTypes.includes(messageType)) {
                try {
                  console.log('📥 Baixando mídia recebida:', { messageType, url: mediaInfo.url });
                  
                  // Download da mídia do WhatsApp
                  const buffer = await downloadMediaMessage(
                    message,
                    'buffer',
                    {},
                    {
                      logger: logger,
                      reuploadRequest: sock!.updateMediaMessage
                    }
                  );
                  
                  console.log('✅ Mídia baixada:', { size: buffer.length, messageType });
                  
                  // Upload para Supabase Storage
                  const mediaType = getMediaTypeFromMime(mediaInfo.mimetype || 'image/jpeg');
                  const organizationId =
                    agentContext?.organizationId || '00000000-0000-0000-0000-000000000001';
                  
                  const uploadResult = await uploadMediaToSupabase(
                    organizationId,
                    external_id,
                    mediaType,
                    buffer,
                    mediaInfo.mimetype || 'image/jpeg'
                  );
                  
                  if (uploadResult && uploadResult.storage_path) {
                    // Atualizar mediaInfo com storage_path
                    mediaInfo.storage_path = uploadResult.storage_path;
                    mediaInfo.url = uploadResult.public_url; // URL do Supabase
                    console.log('✅ Mídia salva no Supabase Storage:', uploadResult.storage_path);
                  }
                } catch (downloadError: any) {
                  console.error('❌ Erro ao baixar/enviar mídia:', downloadError.message);
                  // Não falhar o processamento se o download falhar
                }
              }
            }
            // ============================================
            
            // ✅ VALIDAÇÃO: Verificar se há agente ativo ANTES de enviar para inbox
            let hasActiveAgent = false;
            try {
              const agentCheckResponse = await fetch('http://localhost:3000/api/admin/check-active-agent', {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
                cache: 'no-store'
              });
              
              if (agentCheckResponse.ok) {
                const agentCheckData = await agentCheckResponse.json();
                hasActiveAgent = agentCheckData.hasActiveAgent === true;
              }
            } catch (agentCheckErr) {
              console.warn('⚠️ Erro ao verificar agente (não crítico):', agentCheckErr);
              // Se não conseguir verificar, assumir que não há agente (segurança)
              hasActiveAgent = false;
            }

            // ✅ REMOVIDO: Validação que bloqueava mensagens sem agente ativo
            // Agora processamos mensagens mesmo sem agente - o trigger vai criar leads em "Novos Leads Manual"
            if (!hasActiveAgent) {
              console.warn('⚠️ [WS-BOT] Nenhum agente ativo, mas processando mensagem mesmo assim (trigger criará lead em "Novos Leads Manual")');
              // Não bloquear - continuar processamento para criar lead
            }

            // 1) PRIORIDADE: Broadcast para inbox em tempo real (INBOX FUNCIONA!)
            try {
              const result = await tryBroadcast('/api/inbox/broadcast', {
                event_type: 'message',
                external_id,
                contact_phone: phoneNumber,
                contact_name: pushName,
                contact_avatar_url: contactAvatarUrl,
                direction: fromMe ? 'out' : 'in',
                body: content,
                channel: 'whatsapp',
                message_type: messageType,
                media_info: { ...mediaInfo, quoted_external_id: quotedId, quoted_text: quotedText },
                created_at: new Date(timestamp).toISOString(),
                quoted_external_id: quotedId,
                agent_id: agentContext?.agentId,
                organization_id: agentContext?.organizationId
              });
              console.log('✅ Mensagem enviada para inbox em tempo real:', result);
            } catch (broadcastError) {
              console.error('❌ Erro ao enviar broadcast para inbox:', broadcastError);
            }

            // 2) Opcional: Salvar mensagem no banco (pode falhar se porta estiver errada)
            try {
              const ingestResponse = await fetch('http://localhost:3000/api/messages/ingest', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  ...(agentContext?.organizationId ? { 'x-organization-id': agentContext.organizationId } : {})
                },
                body: JSON.stringify({
                  external_id,
                  contact_phone: phoneNumber,
                  contact_name: pushName, // Adicionado para criação automática de leads
                  contact_avatar_url: contactAvatarUrl, // Adicionado para criação automática de leads
                  direction: fromMe ? 'out' : 'in',
                  body: content,
                  channel: 'whatsapp',
                  message_type: messageType,
                  media_info: { ...mediaInfo, quoted_external_id: quotedId, quoted_text: quotedText },
                  ...(agentContext?.agentId ? { agent_id: agentContext.agentId } : {}),
                  ...(agentContext?.organizationId ? { organization_id: agentContext.organizationId } : {})
                })
              });
              
              if (ingestResponse.ok) {
                console.log('✅ Mensagem salva no banco via ingest API');
              } else {
                const error = await ingestResponse.text();
                console.warn('⚠️ Falha ao salvar no banco (não crítico):', ingestResponse.status, error);
              }
            } catch (ingestError) {
              console.warn('⚠️ Erro ao salvar no banco (não crítico):', ingestError);
            }

            // Auto resposta da IA (somente mensagens de clientes)
            if (!fromMe && agentContext?.agentId && messageType === 'text' && content?.trim()) {
              try {
                logger.info(
                  {
                    agentId: agentContext.agentId,
                    phoneNumber,
                    messagePreview: content.slice(0, 120)
                  },
                  '🔔 Disparando fluxo de auto resposta'
                );

                const agentConfig = await getAgentConfig(agentContext.agentId);
                logger.info(
                  {
                    agentId: agentContext.agentId,
                    autoRespond: agentConfig?.auto_respond,
                    autoQualify: agentConfig?.auto_qualify
                  },
                  '📄 Configuração do agente carregada'
                );

                if (agentConfig?.auto_respond) {
                  const contactId = await getContactIdByPhone(phoneNumber, agentConfig.organization_id);
                  if (!contactId) {
                    logger.warn(
                      { agentId: agentContext.agentId, phoneNumber },
                      '⚠️ Contato não encontrado para auto resposta (continuando sem contactId)'
                    );
                  }

                  const aiResponse = await generateAutoResponse(agentContext.agentId, {
                    message: content,
                    contactId
                  });

                  if (aiResponse) {
                    logger.info(
                      {
                        agentId: agentContext.agentId,
                        responsePreview: aiResponse.slice(0, 120)
                      },
                      '🤖 IA gerou resposta automática, enviando via WhatsApp...'
                    );
                    const sendResult = await sock?.sendMessage(message.key.remoteJid || `${phoneNumber}@s.whatsapp.net`, {
                      text: aiResponse
                    });

                    if (sendResult?.key?.id) {
                      await saveOutboundMessage({
                        externalId: sendResult.key.id,
                        phoneNumber,
                        body: aiResponse,
                        agentId: agentContext.agentId,
                        organizationId: agentContext.organizationId
                      });
                    } else {
                      logger.warn(
                        { agentId: agentContext.agentId },
                        '⚠️ Resultado do envio não retornou ID; usando fallback'
                      );
                      // fallback para registrar com ID sintético
                      const fallbackId = `ai-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
                      await saveOutboundMessage({
                        externalId: fallbackId,
                        phoneNumber,
                        body: aiResponse,
                        agentId: agentContext.agentId,
                        organizationId: agentContext.organizationId
                      });
                    }
                  } else {
                    logger.warn(
                      { agentId: agentContext.agentId },
                      '🤖 IA não retornou resposta (ou falhou), nenhuma mensagem enviada.'
                    );
                  }
                } else {
                  logger.info(
                    { agentId: agentContext.agentId },
                    '🤖 Auto respond desativado para o agente, nenhuma resposta automática será enviada.'
                  );
                }
              } catch (autoErr) {
                logger.error({ err: autoErr }, '❌ Erro ao enviar resposta automática');
              }
            }
          } catch (error) {
            console.error('❌ Erro ao processar mensagem:', error);
          }
        }
      }
    });

    _sock.ev.on("connection.update", async (u) => {
      const { qr, connection, lastDisconnect } = u;

      if (qr) {
        try {
          // Salvar QR como string (não base64 dataURL)
          lastQRBase64 = qr;
          // Terminal (ASCII)
          qrcodeTerminal.generate(qr, { small: true });
          logger.info("QR atualizado (novo QR pronto).");
          
          // Notificar clientes WebSocket
          broadcastToClients({
            type: "qr",
            data: qr
          });
        } catch (e: any) {
          lastError = "Falha ao gerar QR: " + (e?.message || String(e));
          logger.error(lastError);
        }
      }

      if (connection === "open") {
        if (qrTimer) clearTimeout(qrTimer);
        if (connectGuard) clearTimeout(connectGuard);
        state = "open";
        lastError = null;
        backoffAttempts = 0;
        logger.info("✅ Conectado ao WhatsApp");
        
        // Notificar clientes WebSocket
        broadcastToClients({
          type: "connected"
        });
      }

      if (connection === "close") {
        state = "closed";
        const err: any = lastDisconnect?.error;
        const status = err?.output?.statusCode || err?.status || err?.code;
        const message = err?.message || String(err);
        lastError = `Desconectou: ${status} ${message}`;
        logger.error(lastError);
        
        // Notificar clientes WebSocket
        broadcastToClients({
          type: "error",
          message: lastError
        });

        // Tratamento de erros fatais
        const fatalStatuses = [
          DisconnectReason.loggedOut, // 401 credenciais inválidas
          DisconnectReason.multideviceMismatch
        ];
        if (fatalStatuses.includes(status) || status === 401 || status === 403) {
          openCircuit(CIRCUIT_OPEN_MS);
          logger.error("Erro fatal (401/403/logout). Circuito aberto por 60s. Considere resetar /reset-auth.");
          return;
        }

        // Retry controlado
        backoffAttempts++;
        await exponentialBackoffDelay();
        if (!circuitOpen()) startSocket();
      }
    });

    // se abortarmos manualmente
    connectAbortController.signal.addEventListener("abort", () => {
      try { _sock.end(undefined); } catch {}
      if (qrTimer) clearTimeout(qrTimer);
      if (connectGuard) clearTimeout(connectGuard);
      state = "closed";
      lastError = "Conexão abortada manualmente";
      logger.warn(lastError);
    });

  } catch (e: any) {
    state = "closed";
    lastError = "Falha inesperada em startSocket: " + (e?.message || String(e));
    logger.error(lastError);
    backoffAttempts++;
    await exponentialBackoffDelay();
    if (!circuitOpen()) startSocket();
  }
}

// --------- Express API ----------
const app = express();
app.use(express.json({ limit: "100mb" })); // Aumentado para suportar mídias grandes

app.get("/status", (_req, res) => {
  res.json({
    up: true,
    state,
    circuitOpen: circuitOpen(),
    lastError,
    hasQR: !!lastQRBase64,
    hasPairCode: !!lastPairCode,
    backoffAttempts
  });
});

// inicia/força (idempotente)
app.post("/init", async (_req, res) => {
  if (circuitOpen()) return res.status(423).json({ ok: false, error: "Circuit breaker ativo. Tente novamente em 60s ou resete auth." });
  startSocket();
  res.json({ ok: true, state });
});

// retorna o QR atual (base64 dataURL) e renova se necessário
app.get("/qr", async (_req, res) => {
  if (state === "open") return res.status(409).json({ ok: false, error: "Já conectado, QR não é necessário." });

  if (!lastQRBase64) {
    // Se não temos QR ainda, tenta (re)iniciar
    if (state !== "connecting") startSocket();
    return res.status(202).json({ ok: false, pending: true, message: "Gerando QR, tente novamente em 2s" });
  }
  
  try {
    // Converter QR string para base64 dataURL
    const dataURL = await QR.toDataURL(lastQRBase64, { width: 512, margin: 2 });
    res.json({ ok: true, dataURL });
  } catch (error) {
    res.status(500).json({ ok: false, error: "Erro ao gerar QR dataURL" });
  }
});

// pairing code (evita dor de cabeça de QR)
app.get("/pair-code", async (req, res) => {
  try {
    if (!sock) return res.status(503).json({ ok: false, error: "Socket não iniciado. Chame /init e aguarde." });
    const phone = (req.query.phone as string) || process.env.PAIR_PHONE_E164 || "";
    if (!phone) return res.status(400).json({ ok: false, error: "Informe ?phone=+3519... ou defina PAIR_PHONE_E164" });
    lastPairCode = await sock.requestPairingCode(phone);
    res.json({ ok: true, code: lastPairCode });
  } catch (e: any) {
    lastError = e?.message || String(e);
    res.status(500).json({ ok: false, error: lastError });
  }
});

// envia mensagem de teste
app.post("/send", async (req, res) => {
  try {
    if (!sock) return res.status(503).json({ ok: false, error: "Socket não iniciado" });
    if (state !== "open") return res.status(409).json({ ok: false, error: "Não conectado" });
    const { to, text, quotedMessageId, fromMeQuoted } = req.body || {};
    if (!to || !text) return res.status(400).json({ ok: false, error: `Use { "to": "+3519...", "text": "Olá" }` });
    const jid = to.includes("@s.whatsapp.net") ? to : `${to}@s.whatsapp.net`;

    const content: any = { text };
    const options: any = {};
    if (quotedMessageId) {
      const quoted = recentMessagesById.get(quotedMessageId);
      if (quoted) {
        options.quoted = quoted; // uso nativo do Baileys com a WAMessage original
      } else {
        // fallback para chave simples se não achar no cache
        content.quoted = {
          key: {
            remoteJid: jid,
            id: quotedMessageId,
            fromMe: !!fromMeQuoted
          }
        };
      }
    }

    const r = await sock.sendMessage(jid, content, options);
    res.json({ ok: true, response: r });
  } catch (e: any) {
    lastError = e?.message || String(e);
    res.status(500).json({ ok: false, error: lastError });
  }
});

// envia reação para uma mensagem
app.post("/react", async (req, res) => {
  try {
    if (!sock) return res.status(503).json({ ok: false, error: "Socket não iniciado" });
    if (state !== "open") return res.status(409).json({ ok: false, error: "Não conectado" });
    
    const { to, messageId, emoji, fromMe } = req.body || {};
    if (!to || !messageId || !emoji) {
      return res.status(400).json({ 
        ok: false, 
        error: `Use { "to": "+3519...", "messageId": "message_id", "emoji": "👍", "fromMe": false }` 
      });
    }
    
    const jid = to.includes("@s.whatsapp.net") ? to : `${to}@s.whatsapp.net`;
    
    // Enviar reação usando Baileys
    const reaction = {
      react: {
        text: emoji,
        key: {
          remoteJid: jid,
          fromMe: !!fromMe,
          id: messageId
        }
      }
    };
    
    const r = await sock.sendMessage(jid, reaction);
    console.log('👍 Reação enviada:', { to: jid, messageId, emoji, fromMe: !!fromMe, response: r });
    res.json({ ok: true, response: r });
  } catch (e: any) {
    lastError = e?.message || String(e);
    console.error('❌ Erro ao enviar reação:', e);
    res.status(500).json({ ok: false, error: lastError });
  }
});

// Função para converter webm para ogg usando FFmpeg
async function convertWebmToOgg(inputBuffer: Buffer): Promise<Buffer | null> {
  return new Promise((resolve, reject) => {
    const inputPath = path.join(tmpdir(), `input-${Date.now()}.webm`);
    const outputPath = path.join(tmpdir(), `output-${Date.now()}.ogg`);
    
    // Escrever buffer de entrada
    fs.writeFileSync(inputPath, inputBuffer);
    
    // Executar FFmpeg
    const ffmpeg = spawn('ffmpeg', [
      '-i', inputPath,
      '-c:a', 'libopus',
      '-b:a', '32k',
      '-f', 'ogg',
      '-y', // Sobrescrever arquivo de saída
      outputPath
    ]);
    
    let errorOutput = '';
    
    ffmpeg.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });
    
    ffmpeg.on('close', (code) => {
      // Limpar arquivo de entrada
      try { fs.unlinkSync(inputPath); } catch {}
      
      if (code === 0) {
        try {
          const outputBuffer = fs.readFileSync(outputPath);
          // Limpar arquivo de saída
          try { fs.unlinkSync(outputPath); } catch {}
          resolve(outputBuffer);
        } catch (err) {
          reject(err);
        }
      } else {
        // Limpar arquivo de saída em caso de erro
        try { fs.unlinkSync(outputPath); } catch {}
        reject(new Error(`FFmpeg failed with code ${code}: ${errorOutput}`));
      }
    });
    
    ffmpeg.on('error', (err) => {
      // Limpar arquivo de entrada
      try { fs.unlinkSync(inputPath); } catch {}
      reject(err);
    });
  });
}

async function convertWebmToMp3(inputBuffer: Buffer): Promise<Buffer | null> {
  return new Promise((resolve, reject) => {
    const inputPath = path.join(tmpdir(), `input-${Date.now()}.webm`);
    const outputPath = path.join(tmpdir(), `output-${Date.now()}.mp3`);
    
    // Escrever buffer de entrada
    fs.writeFileSync(inputPath, inputBuffer);
    
    // Executar FFmpeg
    const ffmpeg = spawn('ffmpeg', [
      '-i', inputPath,
      '-c:a', 'libmp3lame',
      '-b:a', '64k',
      '-ac', '1', // Mono
      '-ar', '8000', // Sample rate 8kHz para voz
      '-f', 'mp3',
      '-y', // Sobrescrever arquivo de saída
      outputPath
    ]);
    
    let errorOutput = '';
    
    ffmpeg.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });
    
    ffmpeg.on('close', (code) => {
      // Limpar arquivo de entrada
      try { fs.unlinkSync(inputPath); } catch {}
      
      if (code === 0) {
        try {
          const outputBuffer = fs.readFileSync(outputPath);
          // Limpar arquivo de saída
          try { fs.unlinkSync(outputPath); } catch {}
          resolve(outputBuffer);
        } catch (err) {
          reject(err);
        }
      } else {
        // Limpar arquivo de saída em caso de erro
        try { fs.unlinkSync(outputPath); } catch {}
        reject(new Error(`FFmpeg failed with code ${code}: ${errorOutput}`));
      }
    });
    
    ffmpeg.on('error', (err) => {
      // Limpar arquivo de entrada
      try { fs.unlinkSync(inputPath); } catch {}
      reject(err);
    });
  });
}

// Verificar se FFmpeg está disponível
async function checkFFmpegAvailable(): Promise<boolean> {
  return new Promise((resolve) => {
    const ffmpeg = spawn('ffmpeg', ['-version']);
    ffmpeg.on('close', (code) => {
      resolve(code === 0);
    });
    ffmpeg.on('error', () => {
      resolve(false);
    });
  });
}

// envia mídia (imagem, vídeo, documento, áudio)
app.post("/send-media", async (req, res) => {
  try {
    if (!sock) return res.status(503).json({ ok: false, error: "Socket não iniciado" });
    if (state !== "open") return res.status(409).json({ ok: false, error: "Não conectado" });
    
    const { to, type, buffer, mimetype, caption, fileName, ptt } = req.body || {};
    if (!to || !type) {
      return res.status(400).json({ 
        ok: false, 
        error: `Use { "to": "+3519...", "type": "image|video|document|audio", "buffer": "base64...", "mimetype": "image/jpeg", "caption": "legenda" }` 
      });
    }
    
    const jid = to.includes("@s.whatsapp.net") ? to : `${to}@s.whatsapp.net`;
    
    // Converter base64 para Buffer se necessário
    let mediaBuffer: Buffer;
    if (typeof buffer === 'string') {
      // Se vier como base64
      mediaBuffer = Buffer.from(buffer, 'base64');
    } else {
      mediaBuffer = buffer;
    }
    
    let messageContent: any = {};
    
    try {
      switch (type) {
        case 'image':
          messageContent = {
            image: mediaBuffer,
            caption: caption || undefined
          };
          break;
          
        case 'video':
          messageContent = {
            video: mediaBuffer,
            caption: caption || undefined,
            mimetype: mimetype || 'video/mp4'
          };
          break;
          
        case 'document':
          messageContent = {
            document: mediaBuffer,
            mimetype: mimetype || 'application/pdf',
            fileName: fileName || 'document.pdf',
            caption: caption || undefined
          };
          break;
          
        case 'audio':
          // WhatsApp PTT: usar OGG (padrão WhatsApp)
          // MP3 causa crash no Baileys
          let finalMimetype = mimetype || 'audio/webm'
          let finalBuffer = mediaBuffer
          
          // Se for PTT e for webm, converter para OGG
          if (ptt && mimetype?.includes('webm')) {
            const ffmpegAvailable = await checkFFmpegAvailable()
            if (ffmpegAvailable) {
              try {
                console.log('🔄 Convertendo WebM para OGG usando FFmpeg...')
                const convertedBuffer = await convertWebmToOgg(mediaBuffer)
                if (convertedBuffer) {
                  finalBuffer = convertedBuffer
                  finalMimetype = 'audio/ogg;codecs=opus'
                  console.log('✅ Conversão WebM → OGG concluída com sucesso')
                } else {
                  console.log('⚠️ Conversão falhou, mantendo WebM')
                }
              } catch (err) {
                console.error('❌ Erro na conversão:', err)
              }
            } else {
              console.log('⚠️ FFmpeg não disponível, enviando WebM como fallback')
            }
          } else if (ptt && !mimetype?.includes('ogg')) {
            // Se for PTT mas não for ogg, forçar OGG
            finalMimetype = 'audio/ogg;codecs=opus'
            console.log('🔄 PTT detectado, forçando OGG')
          }
          
          messageContent = {
            audio: finalBuffer,
            mimetype: finalMimetype,
            ptt: ptt !== undefined ? ptt : false // false = arquivo de áudio, true = mensagem de voz
          };
          console.log('🎤 Enviando áudio como:', ptt ? 'Mensagem de voz (PTT)' : 'Arquivo de áudio', '- Mimetype:', finalMimetype)
          break;
          
        case 'gif':
          messageContent = {
            video: mediaBuffer,
            mimetype: mimetype || 'video/mp4',
            gifPlayback: true // Flag para GIF
          };
          break;
          
        default:
          return res.status(400).json({ ok: false, error: 'Tipo de mídia não suportado' });
      }
      
      const r = await sock.sendMessage(jid, messageContent);
      console.log('✅ Mídia enviada:', { to: jid, type, response: r });
      res.json({ ok: true, response: r });
    } catch (sendError: any) {
      console.error('❌ Erro ao enviar mídia:', sendError);
      lastError = sendError?.message || String(sendError);
      res.status(500).json({ ok: false, error: lastError });
    }
  } catch (e: any) {
    lastError = e?.message || String(e);
    console.error('❌ Erro ao processar envio de mídia:', e);
    res.status(500).json({ ok: false, error: lastError });
  }
});

// força reconexão suave
app.post("/reconnect", async (_req, res) => {
  try {
    if (connectAbortController) connectAbortController.abort();
    await sleep(200);
    startSocket();
    res.json({ ok: true, message: "Reconexão iniciada" });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: e?.message || String(e) });
  }
});

// reseta credenciais (usa quando 401/logout)
app.post("/reset-auth", async (_req, res) => {
  try {
    if (connectAbortController) connectAbortController.abort();
    await sleep(200);
    // apaga diretório ./auth
    const authDir = path.join(process.cwd(), "auth");
    if (fs.existsSync(authDir)) {
      fs.rmSync(authDir, { recursive: true, force: true });
    }
    lastQRBase64 = null;
    lastPairCode = null;
    backoffAttempts = 0;
    state = "idle";
    // fecha circuito se estava aberto
    circuitOpenUntil = 0;
    res.json({ ok: true, message: "Auth resetado. Chame /init e pareie novamente (QR ou Pair Code)." });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: e?.message || String(e) });
  }
});

// força notificação de status para clientes WebSocket
app.post("/notify-status", async (_req, res) => {
  try {
    const statusMessage = {
      type: "status",
      data: {
        state,
        isConnected: state === "open",
        hasQR: !!lastQRBase64,
        hasPairCode: !!lastPairCode,
        lastError
      }
    };
    
    broadcastToClients(statusMessage);
    res.json({ ok: true, message: "Status notificado para clientes WebSocket", clients: connectedClients.size });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: e?.message || String(e) });
  }
});

// Criar servidor HTTP
const server = createServer(app);

// Configurar WebSocket
setupWebSocket(server);

server.listen(PORT, () => {
  logger.info(`WS-Bot on http://localhost:${PORT}`);
  logger.info(`WebSocket on ws://localhost:${PORT}/stream`);
  // opcional: iniciar automático
  startSocket();
});

// Tratamento de erros do servidor (porta ocupada, etc.)
server.on('error', (err: any) => {
  if (err?.code === 'EADDRINUSE') {
    logger.error('Porta 8080 ocupada (EADDRINUSE). Finalizando para evitar múltiplas instâncias.');
  } else {
    logger.error({ err }, 'Erro no servidor HTTP do WS-Bot');
  }
  try { server.close(); } catch {}
  process.exit(1);
});

// Encerramento limpo
function gracefulShutdown() {
  try { connectAbortController?.abort(); } catch {}
  try { server.close(); } catch {}
  try { sock?.end(undefined); } catch {}
  logger.warn('WS-Bot finalizado com segurança.');
  process.exit(0);
}

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);
