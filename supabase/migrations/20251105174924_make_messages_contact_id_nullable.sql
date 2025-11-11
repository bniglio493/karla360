-- Migration: 082_make_messages_contact_id_nullable.sql
-- Description: Torna contact_id nullable na tabela messages para permitir criação de leads
--              mesmo quando não há contato completo (nome + email + telefone)
-- Date: 2025-11-05

-- ✅ 1. REMOVER CONSTRAINT NOT NULL de contact_id
ALTER TABLE messages 
  ALTER COLUMN contact_id DROP NOT NULL;

-- ✅ 2. ATUALIZAR FOREIGN KEY para permitir NULL (ON DELETE SET NULL)
-- Primeiro, remover a foreign key existente
ALTER TABLE messages 
  DROP CONSTRAINT IF EXISTS messages_contact_id_fkey;

-- Recriar foreign key com ON DELETE SET NULL (para permitir NULL)
ALTER TABLE messages 
  ADD CONSTRAINT messages_contact_id_fkey 
  FOREIGN KEY (contact_id) 
  REFERENCES contacts(id) 
  ON DELETE SET NULL;

-- ✅ 3. COMENTÁRIO
COMMENT ON COLUMN messages.contact_id IS 'ID do contato. Pode ser NULL se a mensagem não tem contato completo (nome + email + telefone). O trigger de criação de leads funciona mesmo sem contact_id.';

-- ✅ 4. VERIFICAR
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'messages' 
    AND column_name = 'contact_id' 
    AND is_nullable = 'YES'
  ) THEN
    RAISE NOTICE '✅ Coluna contact_id agora permite NULL!';
  ELSE
    RAISE WARNING '⚠️ Coluna contact_id ainda não permite NULL!';
  END IF;
END $$;




