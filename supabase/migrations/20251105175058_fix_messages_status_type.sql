-- Migration: 083_fix_messages_status_type.sql
-- Description: Corrige o tipo da coluna status da tabela messages para message_status
--              (foi alterado incorretamente para conversation_status em algum momento)
-- Date: 2025-11-05

-- ✅ 1. VERIFICAR TIPO ATUAL E CORRIGIR
DO $$
BEGIN
  -- Verificar se o tipo está errado
  IF EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'messages' 
    AND column_name = 'status' 
    AND udt_name = 'conversation_status'
  ) THEN
    -- Alterar tipo de volta para message_status
    ALTER TABLE messages 
      ALTER COLUMN status TYPE message_status 
      USING status::text::message_status;
    
    RAISE NOTICE '✅ Tipo da coluna status corrigido de conversation_status para message_status!';
  ELSE
    RAISE NOTICE '✅ Tipo da coluna status já está correto (message_status) ou não existe.';
  END IF;
END $$;




