#!/bin/bash

# Script para criar bucket "messages" no Supabase Storage
# Este script tenta criar o bucket via API do Supabase

set -e

echo "🪣 Configurando bucket 'messages' no Supabase Storage..."

# Carregar variáveis de ambiente
if [ -f .env ]; then
  export $(cat .env | grep -v '^#' | xargs)
fi

# Detectar se é local ou cloud
if [ -z "$SUPABASE_URL" ] && [ -z "$NEXT_PUBLIC_SUPABASE_URL" ]; then
  echo "❌ Variáveis de ambiente SUPABASE_URL não encontradas!"
  exit 1
fi

# Usar NEXT_PUBLIC_SUPABASE_URL se SUPABASE_URL não estiver definido
SUPABASE_URL=${SUPABASE_URL:-$NEXT_PUBLIC_SUPABASE_URL}
SERVICE_KEY=${SUPABASE_SERVICE_ROLE_KEY}

if [ -z "$SERVICE_KEY" ]; then
  echo "❌ Variável SUPABASE_SERVICE_ROLE_KEY não encontrada!"
  echo "💡 Por favor, crie o bucket manualmente no Dashboard"
  echo ""
  echo "Local: http://localhost:54323 > Storage > New bucket"
  echo "Cloud: https://supabase.com/dashboard > Storage > New bucket"
  exit 1
fi

# Detectar base URL do storage
if [[ $SUPABASE_URL == *"localhost"* ]]; then
  STORAGE_URL="http://localhost:54321/storage/v1"
else
  # Cloud Supabase
  STORAGE_URL="${SUPABASE_URL}/storage/v1"
fi

echo "📍 Usando Storage URL: $STORAGE_URL"

# Verificar se o bucket já existe
echo "🔍 Verificando se bucket já existe..."
if curl -s -f "$STORAGE_URL/bucket/messages" \
  -H "apikey: $SERVICE_KEY" \
  -H "Authorization: Bearer $SERVICE_KEY" > /dev/null 2>&1; then
  echo "✅ Bucket 'messages' já existe!"
  exit 0
fi

# Criar o bucket
echo "📦 Criando bucket 'messages'..."
RESPONSE=$(curl -s -w "\n%{http_code}" "$STORAGE_URL/bucket" \
  -X POST \
  -H "apikey: $SERVICE_KEY" \
  -H "Authorization: Bearer $SERVICE_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "messages",
    "public": true,
    "file_size_limit": 52428800,
    "allowed_mime_types": []
  }')

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" -eq 200 ] || [ "$HTTP_CODE" -eq 201 ]; then
  echo "✅ Bucket 'messages' criado com sucesso!"
  echo "$BODY"
else
  echo "❌ Erro ao criar bucket. HTTP $HTTP_CODE"
  echo "$BODY"
  echo ""
  echo "💡 Criando manualmente no Dashboard:"
  if [[ $SUPABASE_URL == *"localhost"* ]]; then
    echo "   http://localhost:54323 > Storage > New bucket"
  else
    echo "   https://supabase.com/dashboard > Storage > New bucket"
  fi
  exit 1
fi

echo ""
echo "🎉 Setup completo!"
echo ""
echo "Próximos passos:"
echo "1. Configure RLS policies no Dashboard (opcional)"
echo "2. Teste fazendo upload de uma imagem de teste"

