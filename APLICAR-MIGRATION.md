# 🔧 Como Aplicar a Migration para Corrigir o Erro de Insert de Mensagens

## ❌ Problema
Erro ao inserir mensagem: `column "status" is of type conversation_status but expression is of type text`

## ✅ Solução

### Passo 1: Aplicar a Migration no Supabase

1. Acesse o **Supabase Dashboard** → **SQL Editor**
2. Copie e cole o conteúdo do arquivo `apply-migration.sql`
3. Execute o script

Isso criará a função `insert_message_safe` que insere mensagens sem problemas de tipo.

### Passo 2: Verificar se a Migration Foi Aplicada

Execute no SQL Editor:
```sql
-- Verificar se função existe
SELECT proname, pg_get_function_arguments(oid) 
FROM pg_proc 
WHERE proname = 'insert_message_safe';
```

### Passo 3: Reiniciar o Servidor Next.js

```bash
# Parar o servidor (Ctrl+C)
# Reiniciar
npm run dev
```

### Passo 4: Testar

1. Envie uma mensagem de texto pelo WhatsApp
2. Verifique os logs no terminal
3. Verifique se o lead foi criado automaticamente no CRM

## 📋 O Que Foi Corrigido

1. ✅ **Lógica de Lead/Contato**: 
   - Lead = Nome + (Email OU Telefone)
   - Contato = Nome + Email + Telefone (todos os 3)

2. ✅ **Validações**: WhatsApp exige telefone, Instagram/Messenger exige username

3. ✅ **Insert de Mensagem**: Garantido que não inclui campo `status` (usa DEFAULT do banco)

4. ✅ **Função RPC**: `insert_message_safe` para fallback caso necessário

## 🐛 Se o Erro Persistir

Se ainda houver erro `conversation_status`, execute também:

```sql
-- Verificar tipo da coluna
SELECT column_name, udt_name, data_type
FROM information_schema.columns 
WHERE table_name = 'messages' 
AND column_name = 'status';

-- Se estiver como conversation_status, corrigir:
ALTER TABLE messages 
  ALTER COLUMN status TYPE message_status 
  USING (
    CASE 
      WHEN status::text IN ('SENT', 'DELIVERED', 'READ', 'FAILED') 
      THEN status::text::message_status
      ELSE 'SENT'::message_status
    END
  );

ALTER TABLE messages 
  ALTER COLUMN status SET DEFAULT 'SENT'::message_status;
```

