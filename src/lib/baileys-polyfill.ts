// Polyfill para resolver erro bufferUtil.mask is not a function
import { Buffer } from 'buffer';

// Polyfill para bufferUtil
if (typeof global !== 'undefined') {
  (global as any).bufferUtil = {
    mask: (source: Buffer, mask: Buffer, output: Buffer, offset: number, length: number) => {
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

// Polyfill para utf-8-validate
if (typeof global !== 'undefined') {
  (global as any).utf8Validate = (data: Buffer) => {
    try {
      data.toString('utf8');
      return true;
    } catch {
      return false;
    }
  };
}

// Polyfill para resolver problemas de WebSocket
if (typeof global !== 'undefined') {
  // Adicionar suporte para WebSocket se não existir
  if (!global.WebSocket) {
    const WebSocket = require('ws');
    global.WebSocket = WebSocket;
  }
  
  // Adicionar suporte para fetch se não existir
  if (!global.fetch) {
    // Usar fetch nativo do Node.js 18+ (não usar node-fetch para evitar problemas ESM)
    console.warn('fetch não disponível globalmente, usando fetch nativo do Node.js');
  }
}

// Polyfill para resolver erro decodeFrame
if (typeof global !== 'undefined') {
  // Adicionar suporte para crypto se não existir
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

export {};
