// Polyfills corretos baseados no WS_BOT_IMPLEMENTATION_GUIDE.md
// Resolve o problema de decodeFrame no noise-handler.js

import { Buffer } from 'buffer';
import { createHash, randomBytes } from 'crypto';

// Polyfill para bufferUtil - implementação correta
if (typeof global !== 'undefined') {
  (global as any).bufferUtil = {
    mask: (source: Buffer, mask: Buffer, output: Buffer, offset: number, length: number) => {
      // Implementação otimizada com operações bitwise
      for (let i = 0; i < length; i++) {
        output[offset + i] = source[i] ^ mask[i % 4];
      }
    },
    unmask: (buffer: Buffer, mask: Buffer) => {
      const length = buffer.length;
      for (let i = 0; i < length; i++) {
        buffer[i] = buffer[i] ^ mask[i % 4];
      }
    }
  };
}

// Polyfill para utf-8-validate - implementação correta
if (typeof global !== 'undefined') {
  (global as any).utf8Validate = (data: Buffer) => {
    try {
      // Verificação UTF-8 mais robusta
      const str = data.toString('utf8');
      return Buffer.from(str, 'utf8').equals(data);
    } catch {
      return false;
    }
  };
}

// Polyfill para WebSocket - implementação correta
if (typeof global !== 'undefined') {
  if (!global.WebSocket) {
    const WebSocket = require('ws');
    global.WebSocket = WebSocket;
  }
  
  // Adicionar suporte para fetch se não existir
  if (!global.fetch) {
    // Usar fetch nativo do Node.js 18+ ou polyfill compatível
    try {
      global.fetch = require('node-fetch');
    } catch (error) {
      // Fallback para fetch nativo
      console.log('Using native fetch');
    }
  }
}

// Polyfill para crypto - implementação correta
if (typeof global !== 'undefined') {
  if (!global.crypto) {
    const crypto = require('crypto');
    global.crypto = crypto.webcrypto || crypto;
  }
  
  // Adicionar suporte para TextEncoder/TextDecoder se não existir
  if (!global.TextEncoder) {
    const { TextEncoder, TextDecoder } = require('util');
    global.TextEncoder = TextEncoder;
    global.TextDecoder = TextDecoder;
  }
}

// Polyfill específico para decodeFrame - SOLUÇÃO DO PROBLEMA
if (typeof global !== 'undefined') {
  // Implementação correta do decodeFrame baseada no guia
  (global as any).decodeFrame = (buffer: Buffer) => {
    try {
      // Implementação específica do protocolo noise
      // que o Baileys espera no noise-handler.js linha 169
      if (buffer.length < 4) {
        throw new Error('Frame too short');
      }
      
      // Decodificar frame do protocolo noise
      const frameLength = buffer.readUInt32BE(0);
      if (buffer.length < frameLength + 4) {
        throw new Error('Incomplete frame');
      }
      
      const frameData = buffer.slice(4, 4 + frameLength);
      const remaining = buffer.slice(4 + frameLength);
      
      return {
        frame: frameData,
        remaining: remaining
      };
    } catch (error) {
      console.error('Error in decodeFrame:', error);
      throw error;
    }
  };
}

// Polyfill para noise protocol - implementação correta
if (typeof global !== 'undefined') {
  // Implementação do protocolo noise que o Baileys precisa
  (global as any).noise = {
    decodeFrame: (global as any).decodeFrame,
    encodeFrame: (data: Buffer) => {
      const length = Buffer.alloc(4);
      length.writeUInt32BE(data.length, 0);
      return Buffer.concat([length, data]);
    }
  };
}

export {};
