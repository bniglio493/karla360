-- Corrigir trigger increment_channel_message_count
-- Usar tabela correta (contact_channels) e comparar tipos corretamente

CREATE OR REPLACE FUNCTION increment_channel_message_count()
RETURNS TRIGGER AS $$
BEGIN
  -- Update message count in contact_channels
  -- ✅ CRÍTICO: Comparar ambos como TEXT para evitar erro de tipo
  UPDATE contact_channels
  SET 
    message_count = message_count + 1,
    last_interaction_at = NEW.created_at
  WHERE contact_id = NEW.contact_id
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
      NEW.channel::text::channel_type,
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
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

COMMENT ON FUNCTION increment_channel_message_count() IS 'Incrementa contador de mensagens por canal em contact_channels. CORRIGIDO: CAST explícito para comparação de tipos.';

