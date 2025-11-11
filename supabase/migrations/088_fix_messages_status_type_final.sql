-- Migration: 088_fix_messages_status_type_final.sql
-- Description: Corrige definitivamente o tipo da coluna status para message_status
--              Remove qualquer tipo conversation_status que possa ter sido aplicado incorretamente
-- Date: 2025-11-05

-- ✅ 1. Verificar e corrigir o tipo da coluna status
DO $$
BEGIN
  -- Verificar se a coluna status existe e qual é o tipo atual
  IF EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'messages' 
    AND column_name = 'status'
  ) THEN
    -- Tentar alterar o tipo para message_status
    BEGIN
      ALTER TABLE messages 
        ALTER COLUMN status TYPE message_status 
        USING CASE
          WHEN status::text = 'SENT' THEN 'SENT'::message_status
          WHEN status::text = 'DELIVERED' THEN 'DELIVERED'::message_status
          WHEN status::text = 'READ' THEN 'READ'::message_status
          WHEN status::text = 'FAILED' THEN 'FAILED'::message_status
          WHEN status::text = 'ai_handling' THEN 'SENT'::message_status
          WHEN status::text = 'human_handling' THEN 'SENT'::message_status
          WHEN status::text = 'closed' THEN 'SENT'::message_status
          WHEN status::text = 'escalated' THEN 'SENT'::message_status
          ELSE 'SENT'::message_status
        END;
      
      -- Definir default
      ALTER TABLE messages 
        ALTER COLUMN status SET DEFAULT 'SENT'::message_status;
      
      RAISE NOTICE '✅ Coluna status agora tem tipo message_status!';
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING '⚠️ Erro ao alterar tipo da coluna status: %', SQLERRM;
    END;
  ELSE
    RAISE NOTICE 'ℹ️ Coluna status não existe na tabela messages.';
  END IF;
END $$;

-- ✅ 2. Verificar se foi corrigido
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'messages' 
    AND column_name = 'status'
    AND udt_name = 'message_status'
  ) THEN
    RAISE NOTICE '✅ Coluna status agora tem tipo message_status!';
  ELSE
    RAISE WARNING '⚠️ Coluna status ainda não tem tipo message_status!';
  END IF;
END $$;




