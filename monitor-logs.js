#!/usr/bin/env node

/**
 * Script para monitorar logs do WS-Bot
 */

const { spawn } = require('child_process');

console.log('🔍 Monitorando logs do WS-Bot...');
console.log('📱 Envie uma mensagem REAL do WhatsApp agora!');
console.log('⏹️  Pressione Ctrl+C para parar');
console.log('');

// Encontrar o processo do WS-Bot
const { exec } = require('child_process');

exec('ps aux | grep "tsx.*ws-bot" | grep -v grep', (error, stdout, stderr) => {
  if (error) {
    console.error('❌ Erro ao encontrar processo:', error);
    return;
  }
  
  const lines = stdout.trim().split('\n');
  if (lines.length === 0 || lines[0] === '') {
    console.log('❌ Processo WS-Bot não encontrado');
    return;
  }
  
  const pid = lines[0].split(/\s+/)[1];
  console.log(`📊 Monitorando processo WS-Bot (PID: ${pid})`);
  console.log('👀 Aguardando mensagens...');
  console.log('');
  
  // Monitorar status a cada 2 segundos
  const monitorInterval = setInterval(async () => {
    try {
      const response = await fetch('http://localhost:8080/status');
      const status = await response.json();
      console.log(`📊 Status: ${status.state} | Circuit: ${status.circuitOpen} | Errors: ${status.lastError || 'none'}`);
    } catch (e) {
      console.log('❌ Erro ao verificar status:', e.message);
    }
  }, 2000);
  
  // Parar monitoramento após 60 segundos
  setTimeout(() => {
    clearInterval(monitorInterval);
    console.log('⏰ Monitoramento finalizado');
  }, 60000);
});

// Capturar Ctrl+C
process.on('SIGINT', () => {
  console.log('\n⏹️  Monitoramento interrompido');
  process.exit(0);
});
