-- PLANNING SYSTEM - SPRINTS E TAREFAS AVANÇADAS
-- Data: 28/10/2025
-- Objetivo: Sistema completo de planejamento para corretores

-- 1. TABELA DE SPRINTS
CREATE TABLE IF NOT EXISTS sprints (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    
    -- Informações básicas
    title VARCHAR(200) NOT NULL,
    description TEXT,
    
    -- Período
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    
    -- Status e progresso
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'cancelled')),
    progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    
    -- Metadados
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT sprints_dates_check CHECK (end_date >= start_date)
);

-- 2. TABELA DE TAREFAS DE SPRINT
CREATE TABLE IF NOT EXISTS sprint_tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    sprint_id UUID NOT NULL REFERENCES sprints(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    
    -- Informações da tarefa
    title VARCHAR(300) NOT NULL,
    description TEXT,
    
    -- Status e prioridade
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    
    -- Tempo estimado
    estimated_time VARCHAR(20), -- Ex: "2h", "30m", "1d"
    
    -- Data de vencimento
    due_date DATE,
    completed_at TIMESTAMP WITH TIME ZONE,
    
    -- Ordem na sprint
    sort_order INTEGER DEFAULT 0,
    
    -- Metadados
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. TABELA DE TAREFAS DIÁRIAS
CREATE TABLE IF NOT EXISTS daily_tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    
    -- Informações da tarefa
    title VARCHAR(300) NOT NULL,
    description TEXT,
    
    -- Categoria
    category VARCHAR(50) DEFAULT 'general' CHECK (category IN (
        'sales', 'marketing', 'admin', 'follow_up', 'prospecting', 'general'
    )),
    
    -- Status e prioridade
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    
    -- Tempo estimado
    estimated_time VARCHAR(20), -- Ex: "2h", "30m", "1d"
    
    -- Data de vencimento
    due_date DATE NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    
    -- Metadados
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. TABELA DE RECOMENDAÇÕES IA
CREATE TABLE IF NOT EXISTS ai_recommendations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    
    -- Tipo de recomendação
    type VARCHAR(50) NOT NULL CHECK (type IN (
        'optimization', 'strategy', 'automation', 'timing', 'pricing', 'follow_up'
    )),
    
    -- Conteúdo
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    
    -- Impacto e esforço
    impact VARCHAR(20) NOT NULL CHECK (impact IN ('low', 'medium', 'high')),
    effort VARCHAR(20) NOT NULL CHECK (effort IN ('low', 'medium', 'high')),
    
    -- Melhoria estimada
    estimated_improvement VARCHAR(100), -- Ex: "+15% conversão", "+8% receita"
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'applied', 'dismissed')),
    applied_at TIMESTAMP WITH TIME ZONE,
    
    -- Metadados
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. TABELA DE MÉTRICAS DE SPRINT
CREATE TABLE IF NOT EXISTS sprint_metrics (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    sprint_id UUID NOT NULL REFERENCES sprints(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    
    -- Métricas
    metric_name VARCHAR(100) NOT NULL, -- Ex: 'leads_contacted', 'sales_closed', 'revenue'
    target_value DECIMAL(15,2) NOT NULL,
    current_value DECIMAL(15,2) DEFAULT 0,
    unit VARCHAR(50) NOT NULL DEFAULT 'number', -- Ex: 'number', 'currency', 'percentage'
    
    -- Metadados
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraint única por sprint e métrica
    CONSTRAINT sprint_metrics_unique UNIQUE (sprint_id, metric_name)
);

-- ÍNDICES PARA PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_sprints_user_id ON sprints(user_id);
CREATE INDEX IF NOT EXISTS idx_sprints_organization_id ON sprints(organization_id);
CREATE INDEX IF NOT EXISTS idx_sprints_status ON sprints(status);
CREATE INDEX IF NOT EXISTS idx_sprints_dates ON sprints(start_date, end_date);

CREATE INDEX IF NOT EXISTS idx_sprint_tasks_sprint_id ON sprint_tasks(sprint_id);
CREATE INDEX IF NOT EXISTS idx_sprint_tasks_user_id ON sprint_tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_sprint_tasks_status ON sprint_tasks(status);
CREATE INDEX IF NOT EXISTS idx_sprint_tasks_priority ON sprint_tasks(priority);

CREATE INDEX IF NOT EXISTS idx_daily_tasks_user_id ON daily_tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_tasks_due_date ON daily_tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_daily_tasks_status ON daily_tasks(status);
CREATE INDEX IF NOT EXISTS idx_daily_tasks_category ON daily_tasks(category);

CREATE INDEX IF NOT EXISTS idx_ai_recommendations_user_id ON ai_recommendations(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_recommendations_type ON ai_recommendations(type);
CREATE INDEX IF NOT EXISTS idx_ai_recommendations_status ON ai_recommendations(status);

CREATE INDEX IF NOT EXISTS idx_sprint_metrics_sprint_id ON sprint_metrics(sprint_id);
CREATE INDEX IF NOT EXISTS idx_sprint_metrics_user_id ON sprint_metrics(user_id);

-- TRIGGERS PARA ATUALIZAR UPDATED_AT
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_sprints_updated_at ON sprints;
CREATE TRIGGER update_sprints_updated_at BEFORE UPDATE ON sprints
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_sprint_tasks_updated_at ON sprint_tasks;
CREATE TRIGGER update_sprint_tasks_updated_at BEFORE UPDATE ON sprint_tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_daily_tasks_updated_at ON daily_tasks;
CREATE TRIGGER update_daily_tasks_updated_at BEFORE UPDATE ON daily_tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_ai_recommendations_updated_at ON ai_recommendations;
CREATE TRIGGER update_ai_recommendations_updated_at BEFORE UPDATE ON ai_recommendations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_sprint_metrics_updated_at ON sprint_metrics;
CREATE TRIGGER update_sprint_metrics_updated_at BEFORE UPDATE ON sprint_metrics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- FUNÇÃO PARA CALCULAR PROGRESSO DA SPRINT
CREATE OR REPLACE FUNCTION calculate_sprint_progress(sprint_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
    total_tasks INTEGER;
    completed_tasks INTEGER;
    progress_percentage INTEGER;
BEGIN
    -- Contar total de tarefas
    SELECT COUNT(*) INTO total_tasks
    FROM sprint_tasks
    WHERE sprint_id = sprint_uuid;
    
    -- Contar tarefas completadas
    SELECT COUNT(*) INTO completed_tasks
    FROM sprint_tasks
    WHERE sprint_id = sprint_uuid AND status = 'completed';
    
    -- Calcular porcentagem
    IF total_tasks = 0 THEN
        progress_percentage := 0;
    ELSE
        progress_percentage := ROUND((completed_tasks::DECIMAL / total_tasks::DECIMAL) * 100);
    END IF;
    
    RETURN progress_percentage;
END;
$$ LANGUAGE plpgsql;

-- TRIGGER PARA ATUALIZAR PROGRESSO DA SPRINT AUTOMATICAMENTE
CREATE OR REPLACE FUNCTION update_sprint_progress()
RETURNS TRIGGER AS $$
BEGIN
    -- Atualizar progresso da sprint
    UPDATE sprints 
    SET progress = calculate_sprint_progress(COALESCE(NEW.sprint_id, OLD.sprint_id)),
        updated_at = NOW()
    WHERE id = COALESCE(NEW.sprint_id, OLD.sprint_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_sprint_progress_trigger ON sprint_tasks;
CREATE TRIGGER update_sprint_progress_trigger
    AFTER INSERT OR UPDATE OR DELETE ON sprint_tasks
    FOR EACH ROW EXECUTE FUNCTION update_sprint_progress();

-- RLS (Row Level Security) POLICIES
ALTER TABLE sprints ENABLE ROW LEVEL SECURITY;
ALTER TABLE sprint_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE sprint_metrics ENABLE ROW LEVEL SECURITY;

-- Políticas para sprints
DROP POLICY IF EXISTS "Users can view their own sprints" ON sprints;
CREATE POLICY "Users can view their own sprints" ON sprints
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own sprints" ON sprints;
CREATE POLICY "Users can insert their own sprints" ON sprints
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own sprints" ON sprints;
CREATE POLICY "Users can update their own sprints" ON sprints
    FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own sprints" ON sprints;
CREATE POLICY "Users can delete their own sprints" ON sprints
    FOR DELETE USING (auth.uid() = user_id);

-- Políticas para sprint_tasks
DROP POLICY IF EXISTS "Users can view their own sprint tasks" ON sprint_tasks;
CREATE POLICY "Users can view their own sprint tasks" ON sprint_tasks
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own sprint tasks" ON sprint_tasks;
CREATE POLICY "Users can insert their own sprint tasks" ON sprint_tasks
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own sprint tasks" ON sprint_tasks;
CREATE POLICY "Users can update their own sprint tasks" ON sprint_tasks
    FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own sprint tasks" ON sprint_tasks;
CREATE POLICY "Users can delete their own sprint tasks" ON sprint_tasks
    FOR DELETE USING (auth.uid() = user_id);

-- Políticas para daily_tasks
DROP POLICY IF EXISTS "Users can view their own daily tasks" ON daily_tasks;
CREATE POLICY "Users can view their own daily tasks" ON daily_tasks
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own daily tasks" ON daily_tasks;
CREATE POLICY "Users can insert their own daily tasks" ON daily_tasks
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own daily tasks" ON daily_tasks;
CREATE POLICY "Users can update their own daily tasks" ON daily_tasks
    FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own daily tasks" ON daily_tasks;
CREATE POLICY "Users can delete their own daily tasks" ON daily_tasks
    FOR DELETE USING (auth.uid() = user_id);

-- Políticas para ai_recommendations
DROP POLICY IF EXISTS "Users can view their own ai recommendations" ON ai_recommendations;
CREATE POLICY "Users can view their own ai recommendations" ON ai_recommendations
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own ai recommendations" ON ai_recommendations;
CREATE POLICY "Users can insert their own ai recommendations" ON ai_recommendations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own ai recommendations" ON ai_recommendations;
CREATE POLICY "Users can update their own ai recommendations" ON ai_recommendations
    FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own ai recommendations" ON ai_recommendations;
CREATE POLICY "Users can delete their own ai recommendations" ON ai_recommendations
    FOR DELETE USING (auth.uid() = user_id);

-- Políticas para sprint_metrics
DROP POLICY IF EXISTS "Users can view their own sprint metrics" ON sprint_metrics;
CREATE POLICY "Users can view their own sprint metrics" ON sprint_metrics
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own sprint metrics" ON sprint_metrics;
CREATE POLICY "Users can insert their own sprint metrics" ON sprint_metrics
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own sprint metrics" ON sprint_metrics;
CREATE POLICY "Users can update their own sprint metrics" ON sprint_metrics
    FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own sprint metrics" ON sprint_metrics;
CREATE POLICY "Users can delete their own sprint metrics" ON sprint_metrics
    FOR DELETE USING (auth.uid() = user_id);
