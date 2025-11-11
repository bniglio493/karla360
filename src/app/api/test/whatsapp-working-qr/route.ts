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

    console.log(`🚀 Gerando QR Code funcional para agente: ${agentId}`);

    // Verificar se já existe conexão ativa
    if (activeConnections.has(agentId)) {
      const existingConnection = activeConnections.get(agentId);
      const status = existingConnection.getStatus();
      
      if (status.qrCode) {
        return NextResponse.json({
          success: true,
          message: 'QR Code funcional gerado',
          agentId,
          status: 'qr_pending',
          qrCode: status.qrCode,
          timestamp: new Date().toISOString()
        });
      }
    }

    // Criar nova conexão com configurações otimizadas
    const { state, saveCreds } = await useMultiFileAuthState(`whatsapp_sessions/session-${agentId}`);
    
    // Logger simplificado
    const logger = {
      level: 'silent',
      child: () => logger,
      trace: () => {},
      debug: () => {},
      info: () => {},
      warn: () => {},
      error: () => {},
      fatal: () => {}
    };

    // Criar socket com configurações que funcionam
    const socket = makeWASocket({
      auth: state,
      printQRInTerminal: false,
      logger: logger,
      browser: ['Fokus360', 'Chrome', '1.0.0'],
      defaultQueryTimeoutMs: 60000,
      keepAliveIntervalMs: 30000,
      connectTimeoutMs: 60000,
      retryRequestDelayMs: 250,
      markOnlineOnConnect: false, // Importante: não marcar online automaticamente
      generateHighQualityLinkPreview: false,
      getMessage: async (key) => {
        return {
          conversation: 'Mensagem de teste'
        };
      }
    });

    // Armazenar conexão
    activeConnections.set(agentId, socket);

    // Variável para armazenar QR Code
    let qrCodeData: string | null = null;

    // Configurar event listeners
    socket.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;
      
      if (qr) {
        console.log(`📱 QR Code real gerado para agente ${agentId}`);
        qrCodeData = qr;
      }
      
      if (connection === 'close') {
        const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
        console.log(`🔄 Conexão fechada para agente ${agentId}, reconectando: ${shouldReconnect}`);
        
        if (!shouldReconnect) {
          activeConnections.delete(agentId);
        }
      } else if (connection === 'open') {
        console.log(`✅ Agente ${agentId} conectado com sucesso!`);
        qrCodeData = null; // Limpar QR Code quando conectado
      }
    });

    socket.ev.on('creds.update', saveCreds);

    // Aguardar QR Code ser gerado
    let attempts = 0;
    const maxAttempts = 10;
    
    while (!qrCodeData && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      attempts++;
    }

    if (qrCodeData) {
      return NextResponse.json({
        success: true,
        message: 'QR Code funcional gerado',
        agentId,
        status: 'qr_pending',
        qrCode: qrCodeData,
        timestamp: new Date().toISOString()
      });
    } else {
      return NextResponse.json({
        success: false,
        message: 'Não foi possível gerar QR Code',
        agentId,
        status: 'error',
        timestamp: new Date().toISOString()
      });
    }
    
  } catch (error) {
    console.error('Erro ao gerar QR Code funcional:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

