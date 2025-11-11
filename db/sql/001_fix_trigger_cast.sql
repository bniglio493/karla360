-- 001_fix_trigger_cast.sql
-- Objetivo: evitar o erro "operator does not exist: channel_type = message_channel"
-- Fazendo todas as comparações entre ENUMs como texto (::text), sem mudar tipos de coluna.
-- Obs.: Ajuste o NOME da função e qualquer lógica específica conforme seu trigger atual.

-- Descobrir triggers e funções (rodar manualmente no editor se quiser):
-- SELECT tg.tgname, p.proname, pg_get_triggerdef(tg.oid)
-- FROM pg_trigger tg JOIN pg_proc p ON p.oid = tg.tgfoid
-- JOIN pg_class c ON c.oid = tg.tgrelid
-- WHERE c.relname = 'messages' AND NOT tg.tgisinternal;

-- EXEMPLO de função BEFORE INSERT em messages:
-- Substitua 'public.messages_before_insert' pelo nome da SUA função de trigger.
CREATE OR REPLACE FUNCTION public.messages_before_insert()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  -- EXEMPLO genérico:
  -- Onde antes havia: IF NEW.message_channel = ref.channel_type THEN
  -- Trocar para:      IF (NEW.message_channel::text) = (ref.channel_type::text) THEN
  --
  -- Aplique essa regra em todos os pontos da função que comparam ENUMs distintos.

  RETURN NEW;
END;
$$;

-- Se necessário, desabilite e reabilite o trigger para recompilar:
-- ALTER TABLE public.messages DISABLE TRIGGER <nome_do_trigger>;
-- ALTER TABLE public.messages ENABLE TRIGGER <nome_do_trigger>;
