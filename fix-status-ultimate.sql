-- Correção ULTIMATE: Remover completamente qualquer referência a conversation_status na coluna status
-- e garantir que está como message_status

-- 1. Verificar tipo atual
DO $$
DECLARE
  v_current_type TEXT;
BEGIN
  SELECT typname INTO v_current_type
  FROM pg_type t
  JOIN pg_attribute a ON a.atttypid = t.oid
  JOIN pg_class c ON c.oid = a.attrelid
  WHERE c.relname = 'messages' AND a.attname = 'status';
  
  RAISE NOTICE 'Tipo atual da coluna status: %', v_current_type;
  
  IF v_current_type != 'message_status' THEN
    -- 2. Remover DEFAULT
    ALTER TABLE messages ALTER COLUMN status DROP DEFAULT;
    
    -- 3. Forçar mudança de tipo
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
    
    -- 4. Restaurar DEFAULT
    ALTER TABLE messages 
      ALTER COLUMN status SET DEFAULT 'SENT'::message_status;
    
    RAISE NOTICE '✅ Tipo corrigido para message_status!';
  ELSE
    RAISE NOTICE '✅ Tipo já está correto (message_status)!';
  END IF;
END $$;

-- 5. Verificar novamente
SELECT 
  column_name, 
  udt_name, 
  data_type, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'messages' 
AND column_name = 'status';

