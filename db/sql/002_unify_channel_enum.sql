-- 002_unify_channel_enum.sql
-- Objetivo: padronizar um ÚNICO ENUM para todos os canais e encerrar a causa raiz.
-- Execute em janela de manutenção. Faça backup antes.

BEGIN;

-- 1) Cria tipo unificado (ajuste a lista conforme seus canais reais)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'channel_enum') THEN
    CREATE TYPE public.channel_enum AS ENUM (
      'whatsapp', 'instagram', 'telegram', 'email', 'sms', 'messenger'
    );
  END IF;
END$$;

-- 2) Migrar colunas existentes para channel_enum
-- Ajuste nomes de tabela/coluna se necessário.
ALTER TABLE public.messages
  ALTER COLUMN message_channel TYPE public.channel_enum
  USING (message_channel::text::public.channel_enum);

ALTER TABLE public.ai_agent_channels
  ALTER COLUMN channel_type TYPE public.channel_enum
  USING (channel_type::text::public.channel_enum);

-- 3) Ajustar triggers/funções:
-- Agora que ambos são channel_enum, remova casts ::text e compare diretamente se desejar.
-- Ex.: IF NEW.message_channel = ref.channel_type THEN ...

COMMIT;

-- Depois de confirmar que nada usa mais os ENUMs antigos:
-- DROP TYPE public.channel_type;
-- DROP TYPE public.message_channel;
