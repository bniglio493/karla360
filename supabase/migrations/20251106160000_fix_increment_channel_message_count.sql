-- ✅ MIGRATION: Fix increment_channel_message_count trigger - Resolve erro de tipo
-- Data: 2025-11-06
-- Problema: Erro "operator does not exist: text = message_channel"
-- Solução: Adicionar cast explícito para comparar tipos diferentes de ENUM

CREATE OR REPLACE FUNCTION increment_channel_message_count()
RETURNS TRIGGER AS $$
BEGIN
  -- Update message count in contact_channels
  -- This helps determine preferred channel
  
  UPDATE contact_channels
  SET 
    message_count = message_count + 1,
    last_interaction_at = NEW.created_at
  WHERE contact_id = NEW.contact_id
    -- ✅ CRÍTICO: Adicionar cast para comparar tipos diferentes de ENUM
    AND channel_type::text = NEW.channel::text
    AND channel_identifier = (
      SELECT phone FROM contacts WHERE id = NEW.contact_id
    );
  
  -- If channel doesn't exist yet, create it
  IF NOT FOUND THEN
    INSERT INTO contact_channels (
      contact_id,
      channel_type,
      channel_identifier,
      is_primary,
      message_count,
      last_interaction_at
    )
    SELECT 
      NEW.contact_id,
      NEW.channel::text,  -- ✅ CRÍTICO: Cast para text ao inserir
      c.phone,
      true, -- First channel is primary by default
      1,
      NEW.created_at
    FROM contacts c
    WHERE c.id = NEW.contact_id
    ON CONFLICT (channel_type, channel_identifier) DO NOTHING;
  END IF;
  
  RETURN NEW;
  
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'Failed to increment channel message count: %', SQLERRM;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ✅ Garantir que o trigger existe
DROP TRIGGER IF EXISTS trigger_increment_channel_message_count ON messages;
CREATE TRIGGER trigger_increment_channel_message_count
  AFTER INSERT ON messages
  FOR EACH ROW
  WHEN (NEW.direction = 'INBOUND')
  EXECUTE FUNCTION increment_channel_message_count();

COMMENT ON FUNCTION increment_channel_message_count() IS 'Incrementa contador de mensagens no canal do contato. CORRIGIDO: Cast explícito para comparar tipos diferentes de ENUM.';

