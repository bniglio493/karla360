#!/bin/bash

# Script para iniciar o servidor do BrowserTools MCP
echo "🚀 Iniciando o servidor do BrowserTools MCP..."
echo "📋 Certifique-se de que:"
echo "   1. A extensão BrowserTools está instalada no Chrome"
echo "   2. O painel 'BrowserToolsMCP' está ativo no DevTools"
echo "   3. Apenas uma instância do DevTools está aberta"
echo ""

# Inicia o servidor
npx @agentdeskai/browser-tools-server@1.2.0



