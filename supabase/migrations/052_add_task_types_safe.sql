-- ============================================
-- MIGRATION 100% SEGURA - Adicionar tipos de task ao enum
-- Data: 23/01/2025
-- Objetivo: Adicionar VIDEO_CALL e VISIT ao enum task_type
-- ============================================
-- 
-- ✅ GARANTIAS:
-- - Usa ALTER TYPE ... ADD VALUE (seguro, não altera existente)
-- - Verifica antes de adicionar
-- - Pode ser executada múltiplas vezes sem problemas
-- - Não deleta dados existentes
-- ============================================

-- 1. Adicionar VIDEO_CALL ao enum APENAS se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum 
    WHERE enumlabel = 'VIDEO_CALL' 
    AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'task_type')
  ) THEN
    ALTER TYPE task_type ADD VALUE 'VIDEO_CALL';
    RAISE NOTICE '✅ VIDEO_CALL adicionado ao enum task_type';
  ELSE
    RAISE NOTICE 'ℹ️ VIDEO_CALL já existe no enum task_type';
  END IF;
END $$;

-- 2. Adicionar VISIT ao enum APENAS se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum 
    WHERE enumlabel = 'VISIT' 
    AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'task_type')
  ) THEN
    ALTER TYPE task_type ADD VALUE 'VISIT';
    RAISE NOTICE '✅ VISIT adicionado ao enum task_type';
  ELSE
    RAISE NOTICE 'ℹ️ VISIT já existe no enum task_type';
  END IF;
END $$;

-- ✅ MIGRATION CONCLUÍDA COM SEGURANÇA
SELECT '✅ Migration task_type atualizada com sucesso (100% segura)' AS status;

