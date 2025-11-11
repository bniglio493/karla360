-- Corrigir trigger increment_channel_message_count
-- Problema: comparação de tipos entre text e message_channel

CREATE OR REPLACE FUNCTION increment_channel_message_count()
RETURNS TRIGGER AS $$
BEGIN
    -- ✅ CRÍTICO: Comparar ambos como TEXT para evitar erro de tipo
    UPDATE channel_stats
    SET 
        message_count = message_count + 1,
        last_message_at = NEW.created_at
    WHERE channel_stats.channel_type::text = NEW.channel::text
    AND channel_stats.organization_id = NEW.organization_id;
    
    -- Se não encontrou registro, criar um novo
    IF NOT FOUND THEN
        INSERT INTO channel_stats (
            organization_id,
            channel_type,
            message_count,
            last_message_at
        ) VALUES (
            NEW.organization_id,
            NEW.channel::text::channel_type,
            1,
            NEW.created_at
        )
        ON CONFLICT (organization_id, channel_type) 
        DO UPDATE SET 
            message_count = channel_stats.message_count + 1,
            last_message_at = NEW.created_at;
    END IF;
    
    RETURN NEW;
    
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'Failed to increment channel message count: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

COMMENT ON FUNCTION increment_channel_message_count() IS 'Incrementa contador de mensagens por canal. CORRIGIDO: CAST explícito para comparação de tipos.';

