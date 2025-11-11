-- Desabilitar definitivamente o trigger que cria conversas automaticamente
-- para resolver problema de tipo channel_type vs message_channel
DROP TRIGGER IF EXISTS trigger_create_conversation_from_message ON messages;
DROP TRIGGER IF EXISTS create_conversation_from_message_trigger ON messages;






