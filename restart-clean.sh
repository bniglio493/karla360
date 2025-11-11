#!/bin/bash

# 🔄 Script para Reiniciar Next.js com Limite de Arquivos Aumentado

echo "🧹 Limpando cache do Next.js..."
rm -rf .next

echo "📊 Aumentando limite de arquivos abertos..."
ulimit -n 65536

echo "🚀 Iniciando Next.js..."
npm run dev

