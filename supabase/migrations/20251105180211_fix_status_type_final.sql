-- Migration: 086_fix_status_type_final.sql
-- Description: Corrige definitivamente o tipo da coluna status para message_status
-- Date: 2025-11-05

-- ✅ 1. VERIFICAR TIPO ATUAL E CORRIGIR DEFINITIVAMENTE
DO $$
DECLARE
  current_type TEXT;
BEGIN
  -- Verificar tipo atual
  SELECT udt_name INTO current_type
  FROM information_schema.columns
  WHERE table_name = 'messages' 
  AND column_name = 'status';
  
  RAISE NOTICE 'Tipo atual da coluna status: %', current_type;
  
  -- Se não for message_status, corrigir
  IF current_type != 'message_status' THEN
    RAISE NOTICE 'Corrigindo tipo de % para message_status...', current_type;
    
    -- Remover DEFAULT temporariamente
    ALTER TABLE messages ALTER COLUMN status DROP DEFAULT;
    
    -- Converter tipo
    ALTER TABLE messages 
      ALTER COLUMN status TYPE message_status 
      USING (
        CASE 
          WHEN status::text = 'SENT' THEN 'SENT'::message_status
          WHEN status::text = 'DELIVERED' THEN 'DELIVERED'::message_status
          WHEN status::text = 'READ' THEN 'READ'::message_status
          WHEN status::text = 'FAILED' THEN 'FAILED'::message_status
          WHEN status::text = 'ai_handling' THEN 'SENT'::message_status
          WHEN status::text = 'human_handling' THEN 'SENT'::message_status
          WHEN status::text = 'closed' THEN 'SENT'::message_status
          WHEN status::text = 'escalated' THEN 'SENT'::message_status
          ELSE 'SENT'::message_status
        END
      );
    
    -- Restaurar DEFAULT
    ALTER TABLE messages 
      ALTER COLUMN status SET DEFAULT 'SENT'::message_status;
    
    RAISE NOTICE '✅ Tipo corrigido para message_status!';
  ELSE
    RAISE NOTICE '✅ Tipo já está correto (message_status)!';
  END IF;
END $$;

-- ✅ 2. VERIFICAÇÃO FINAL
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




