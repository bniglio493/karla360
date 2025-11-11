import { NextRequest, NextResponse } from 'next/server';
import { makeWASocket, DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import QRCode from 'qrcode';
import '@/lib/baileys-polyfill';

// Armazenar instâncias ativas
const activeConnections = new Map<string, any>();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get('agentId');

    if (!agentId) {
      return NextResponse.json({ error: 'agentId é obrigatório' }, { status: 400 });
    }

    console.log(`🚀 Gerando QR Code real para agente: ${agentId}`);

    // Verificar se já existe conexão ativa
    if (activeConnections.has(agentId)) {
      const existingConnection = activeConnections.get(agentId);
      const status = existingConnection.getStatus();
      
      if (status.qrCode) {
        return NextResponse.json({
          success: true,
          message: 'QR Code real gerado',
          agentId,
          status: 'qr_pending',
          qrCode: status.qrCode,
          timestamp: new Date().toISOString()
        });
      }
    }

    // Criar nova conexão
    const { state, saveCreds } = await useMultiFileAuthState(`whatsapp_sessions/session-${agentId}`);
    
    // Logger customizado
    const customLogger = {
      level: 'info',
      child: () => customLogger,
      trace: () => {},
      debug: () => {},
      info: (...args: any[]) => console.log('[Baileys]', ...args),
      warn: (...args: any[]) => console.warn('[Baileys]', ...args),
      error: (...args: any[]) => console.error('[Baileys]', ...args),
      fatal: (...args: any[]) => console.error('[Baileys FATAL]', ...args)
    };

    // Criar socket
    const socket = makeWASocket({
      auth: state,
      printQRInTerminal: false,
      logger: customLogger,
      browser: ['Fokus360', 'Chrome', '1.0.0'],
      defaultQueryTimeoutMs: 60000,
      keepAliveIntervalMs: 30000,
      connectTimeoutMs: 60000,
      retryRequestDelayMs: 250,
      markOnlineOnConnect: true,
      generateHighQualityLinkPreview: true,
      getMessage: async (key) => {
        return {
          conversation: 'Mensagem de teste'
        };
      }
    });

    // Armazenar conexão
    activeConnections.set(agentId, socket);

    // Configurar event listeners
    socket.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;
      
      if (qr) {
        console.log(`📱 QR Code gerado para agente ${agentId}:`, qr);
        // O QR Code será retornado na próxima requisição
      }
      
      if (connection === 'close') {
        const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
        console.log(`🔄 Conexão fechada para agente ${agentId}, reconectando: ${shouldReconnect}`);
        
        if (!shouldReconnect) {
          activeConnections.delete(agentId);
        }
      } else if (connection === 'open') {
        console.log(`✅ Agente ${agentId} conectado com sucesso!`);
      }
    });

    socket.ev.on('creds.update', saveCreds);

    // Aguardar um pouco para o QR Code ser gerado
    await new Promise(resolve => setTimeout(resolve, 3000));

    const status = {
      connectionState: 'connecting',
      qrCode: null,
      phoneNumber: null,
      isConnected: false
    };

    // Verificar se há QR Code disponível
    if (socket.qr) {
      status.qrCode = socket.qr;
      status.connectionState = 'qr_pending';
    }

    return NextResponse.json({
      success: true,
      message: 'QR Code real gerado',
      agentId,
      status: status.connectionState,
      qrCode: status.qrCode,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Erro ao gerar QR Code real:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
