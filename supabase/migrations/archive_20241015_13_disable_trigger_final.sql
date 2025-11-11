-- Desabilitar o trigger que está causando problemas
DROP TRIGGER IF EXISTS create_conversation_from_message_trigger ON messages;

-- Verificar se o trigger foi removido
SELECT trigger_name 
FROM information_schema.triggers 
WHERE trigger_name = 'create_conversation_from_message_trigger';






