-- Desabilitar temporariamente o trigger que cria conversas automaticamente
-- para resolver problema de RLS
DROP TRIGGER IF EXISTS create_conversation_from_message_trigger ON messages;






