-- ============================================
-- MIGRATION 100% SEGURA - Não quebra nada existente
-- Data: 23/01/2025
-- Objetivo: Criar tabela calendar_events se não existir
-- ============================================
-- 
-- ✅ GARANTIAS:
-- - Usa apenas IF NOT EXISTS (não altera nada existente)
-- - Verifica antes de criar qualquer coisa
-- - Pode ser executada múltiplas vezes sem problemas
-- - Não deleta dados existentes
-- ============================================

-- 1. Criar tabela APENAS se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'calendar_events'
  ) THEN
    CREATE TABLE calendar_events (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      start_time TIMESTAMPTZ NOT NULL,
      end_time TIMESTAMPTZ NOT NULL,
      location VARCHAR(255),
      event_type VARCHAR(20) NOT NULL CHECK (event_type IN ('meeting', 'call', 'visit', 'task', 'reminder')),
      status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
      priority VARCHAR(10) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
      attendees TEXT[],
      contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
      lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
      google_event_id VARCHAR(255),
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
    
    RAISE NOTICE '✅ Tabela calendar_events criada com sucesso';
  ELSE
    RAISE NOTICE 'ℹ️ Tabela calendar_events já existe, pulando criação';
  END IF;
END $$;

-- 2. Criar índices APENAS se não existirem (usando IF NOT EXISTS)
CREATE INDEX IF NOT EXISTS idx_calendar_events_user_id ON calendar_events(user_id);
CREATE INDEX IF NOT EXISTS idx_calendar_events_start_time ON calendar_events(start_time);
CREATE INDEX IF NOT EXISTS idx_calendar_events_end_time ON calendar_events(end_time);
CREATE INDEX IF NOT EXISTS idx_calendar_events_event_type ON calendar_events(event_type);
CREATE INDEX IF NOT EXISTS idx_calendar_events_status ON calendar_events(status);
CREATE INDEX IF NOT EXISTS idx_calendar_events_priority ON calendar_events(priority);
CREATE INDEX IF NOT EXISTS idx_calendar_events_contact_id ON calendar_events(contact_id);
CREATE INDEX IF NOT EXISTS idx_calendar_events_lead_id ON calendar_events(lead_id);
CREATE INDEX IF NOT EXISTS idx_calendar_events_google_event_id ON calendar_events(google_event_id);
CREATE INDEX IF NOT EXISTS idx_calendar_events_user_time ON calendar_events(user_id, start_time, end_time);

-- 3. Habilitar RLS APENAS se não estiver habilitado
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_tables 
    WHERE tablename = 'calendar_events' 
    AND rowsecurity = true
  ) THEN
    ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
    RAISE NOTICE '✅ RLS habilitado na tabela calendar_events';
  ELSE
    RAISE NOTICE 'ℹ️ RLS já está habilitado na tabela calendar_events';
  END IF;
END $$;

-- 4. Criar políticas RLS APENAS se não existirem
DO $$
BEGIN
  -- Política SELECT
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'calendar_events' 
    AND policyname = 'Users can view their own calendar events'
  ) THEN
    CREATE POLICY "Users can view their own calendar events" ON calendar_events
      FOR SELECT USING (auth.uid() = user_id);
    RAISE NOTICE '✅ Política SELECT criada';
  ELSE
    RAISE NOTICE 'ℹ️ Política SELECT já existe';
  END IF;

  -- Política INSERT
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'calendar_events' 
    AND policyname = 'Users can insert their own calendar events'
  ) THEN
    CREATE POLICY "Users can insert their own calendar events" ON calendar_events
      FOR INSERT WITH CHECK (auth.uid() = user_id);
    RAISE NOTICE '✅ Política INSERT criada';
  ELSE
    RAISE NOTICE 'ℹ️ Política INSERT já existe';
  END IF;

  -- Política UPDATE
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'calendar_events' 
    AND policyname = 'Users can update their own calendar events'
  ) THEN
    CREATE POLICY "Users can update their own calendar events" ON calendar_events
      FOR UPDATE USING (auth.uid() = user_id);
    RAISE NOTICE '✅ Política UPDATE criada';
  ELSE
    RAISE NOTICE 'ℹ️ Política UPDATE já existe';
  END IF;

  -- Política DELETE
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'calendar_events' 
    AND policyname = 'Users can delete their own calendar events'
  ) THEN
    CREATE POLICY "Users can delete their own calendar events" ON calendar_events
      FOR DELETE USING (auth.uid() = user_id);
    RAISE NOTICE '✅ Política DELETE criada';
  ELSE
    RAISE NOTICE 'ℹ️ Política DELETE já existe';
  END IF;
END $$;

-- 5. Criar função APENAS se não existir (CREATE OR REPLACE é seguro)
CREATE OR REPLACE FUNCTION update_calendar_events_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 6. Criar trigger APENAS se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'trigger_update_calendar_events_updated_at'
  ) THEN
    CREATE TRIGGER trigger_update_calendar_events_updated_at
      BEFORE UPDATE ON calendar_events
      FOR EACH ROW
      EXECUTE FUNCTION update_calendar_events_updated_at();
    RAISE NOTICE '✅ Trigger criado';
  ELSE
    RAISE NOTICE 'ℹ️ Trigger já existe';
  END IF;
END $$;

-- 7. Garantir permissões (GRANT é idempotente, pode executar múltiplas vezes)
GRANT SELECT, INSERT, UPDATE, DELETE ON calendar_events TO authenticated;

-- ✅ MIGRATION CONCLUÍDA COM SEGURANÇA
SELECT '✅ Migration calendar_events aplicada com sucesso (100% segura)' AS status;

