-- ============================================
-- CORREÇÃO COMPLETA DO REAL-TIME
-- Execute este SQL no Supabase Studio SQL Editor
-- Isso vai corrigir o real-time sem perder nada
-- ============================================

-- ✅ 1. Configurar REPLICA IDENTITY FULL (ESSENCIAL para real-time)
ALTER TABLE leads REPLICA IDENTITY FULL;

-- ✅ 2. Garantir que a tabela leads está na publicação realtime
-- (Supabase cria automaticamente, mas vamos garantir)
DO $$
BEGIN
  -- Verificar se leads está na publicação
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'leads'
  ) THEN
    -- Adicionar à publicação (se não estiver)
    ALTER PUBLICATION supabase_realtime ADD TABLE leads;
    RAISE NOTICE '✅ Tabela leads adicionada à publicação realtime';
  ELSE
    RAISE NOTICE '✅ Tabela leads já está na publicação realtime';
  END IF;
END $$;

-- ✅ 3. Verificar status
SELECT 
  '✅ REPLICA IDENTITY: ' || 
  CASE 
    WHEN relreplident = 'f' THEN 'FULL ✅'
    WHEN relreplident = 'd' THEN 'DEFAULT (pode não funcionar)'
    ELSE 'DESCONHECIDO'
  END as status_replica,
  '✅ PUBLICATION: ' ||
  CASE 
    WHEN EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'leads')
      THEN 'INCLUÍDA ✅'
    ELSE 'NÃO INCLUÍDA ❌'
  END as status_publication
FROM pg_class 
WHERE relname = 'leads';





