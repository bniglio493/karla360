-- Forçar correção do tipo status na tabela messages
-- Primeiro, remover qualquer constraint ou default que possa estar interferindo

-- 1. Remover DEFAULT temporariamente
ALTER TABLE messages ALTER COLUMN status DROP DEFAULT;

-- 2. Forçar conversão do tipo
ALTER TABLE messages 
  ALTER COLUMN status TYPE message_status 
  USING (
    CASE 
      WHEN status::text IN ('SENT', 'DELIVERED', 'READ', 'FAILED') 
      THEN status::text::message_status
      WHEN status IS NULL THEN NULL
      ELSE 'SENT'::message_status
    END
  );

-- 3. Restaurar DEFAULT
ALTER TABLE messages 
  ALTER COLUMN status SET DEFAULT 'SENT'::message_status;

-- 4. Verificar se foi corrigido
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'messages' 
    AND column_name = 'status' 
    AND udt_name = 'message_status'
  ) THEN
    RAISE NOTICE '✅ Tipo da coluna status corrigido para message_status!';
  ELSE
    RAISE WARNING '❌ Tipo da coluna status AINDA está errado!';
  END IF;
END $$;

