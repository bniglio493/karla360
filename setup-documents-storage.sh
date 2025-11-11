#!/bin/bash

# Script para configurar Storage Bucket e Políticas para documentos
# Supabase Local

echo "🔧 Configurando Storage Bucket e Políticas..."

# Credenciais do Supabase Local
SUPABASE_URL="http://127.0.0.1:54321"
ANON_KEY="sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH"
SERVICE_ROLE_KEY="sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz"

# Criar bucket documents
echo "📦 Criando bucket 'documents'..."
curl -X POST \
  "$SUPABASE_URL/storage/v1/bucket" \
  -H "apikey: $SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "documents",
    "public": true,
    "file_size_limit": 52428800,
    "allowed_mime_types": null
  }'

echo -e "\n✅ Bucket criado!"

# Criar políticas de storage
echo "🔐 Criando políticas de storage..."

# Política 1: Upload
curl -X POST \
  "$SUPABASE_URL/rest/v1/rpc/create_policy" \
  -H "apikey: $SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "policy_name": "Allow authenticated users to upload documents",
    "table_name": "storage.objects",
    "operation": "INSERT",
    "definition": "(bucket_id = '\''documents'\'' AND auth.role() = '\''authenticated'\'')",
    "check": "(bucket_id = '\''documents'\'' AND auth.role() = '\''authenticated'\'')"
  }' 2>/dev/null || echo "Política de upload já existe ou erro ao criar"

# Política 2: Select (View)
curl -X POST \
  "$SUPABASE_URL/rest/v1/rpc/create_policy" \
  -H "apikey: $SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "policy_name": "Allow authenticated users to view documents",
    "table_name": "storage.objects",
    "operation": "SELECT",
    "definition": "(bucket_id = '\''documents'\'' AND auth.role() = '\''authenticated'\'')",
    "check": null
  }' 2>/dev/null || echo "Política de visualização já existe ou erro ao criar"

# Política 3: Delete
curl -X POST \
  "$SUPABASE_URL/rest/v1/rpc/create_policy" \
  -H "apikey: $SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "policy_name": "Allow authenticated users to delete documents",
    "table_name": "storage.objects",
    "operation": "DELETE",
    "definition": "(bucket_id = '\''documents'\'' AND auth.role() = '\''authenticated'\'')",
    "check": null
  }' 2>/dev/null || echo "Política de exclusão já existe ou erro ao criar"

echo -e "\n✅ Políticas criadas!"
echo -e "\n🎉 Configuração completa!"
echo ""
echo "📝 Nota: As políticas foram criadas via RPC. Se não funcionarem,"
echo "   você precisa criá-las manualmente via SQL no Supabase Studio:"
echo "   http://127.0.0.1:54323"
echo ""
