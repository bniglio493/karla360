-- Migration: 084_force_fix_messages_status.sql
-- Description: Força a correção do tipo da coluna status da tabela messages
-- Date: 2025-11-05

-- ✅ 1. REMOVER CONSTRAINT DEFAULT (se existir)
ALTER TABLE messages 
  ALTER COLUMN status DROP DEFAULT;

-- ✅ 2. FORÇAR MUDANÇA DE TIPO usando CAST
ALTER TABLE messages 
  ALTER COLUMN status TYPE message_status 
  USING (
    CASE 
      WHEN status::text = 'SENT' THEN 'SENT'::message_status
      WHEN status::text = 'DELIVERED' THEN 'DELIVERED'::message_status
      WHEN status::text = 'READ' THEN 'READ'::message_status
      WHEN status::text = 'FAILED' THEN 'FAILED'::message_status
      ELSE 'SENT'::message_status
    END
  );

-- ✅ 3. RESTAURAR DEFAULT
ALTER TABLE messages 
  ALTER COLUMN status SET DEFAULT 'SENT'::message_status;

-- ✅ 4. VERIFICAR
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




