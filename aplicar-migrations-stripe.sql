-- ========================================
-- MIGRATIONS DO STRIPE PARA BILLING
-- Execute este script no Supabase Studio
-- http://127.0.0.1:54323 > SQL Editor
-- ========================================

-- ==========================================
-- MIGRATION 1: Adicionar stripe_customer_id
-- ==========================================

-- Adicionar coluna stripe_customer_id à tabela users (se não existir)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' 
        AND column_name = 'stripe_customer_id'
    ) THEN
        ALTER TABLE public.users ADD COLUMN stripe_customer_id TEXT UNIQUE;
        RAISE NOTICE 'Coluna stripe_customer_id adicionada';
    ELSE
        RAISE NOTICE 'Coluna stripe_customer_id já existe';
    END IF;
END $$;

-- Criar índice (se não existir)
CREATE INDEX IF NOT EXISTS idx_users_stripe_customer_id ON public.users (stripe_customer_id);

-- ==========================================
-- MIGRATION 2: Criar tabela subscriptions
-- ==========================================

CREATE TABLE IF NOT EXISTS public.subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
    stripe_subscription_id TEXT UNIQUE NOT NULL,
    stripe_customer_id TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    plan_type TEXT NOT NULL,
    price_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    current_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    current_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    trial_start TIMESTAMP WITH TIME ZONE,
    trial_end TIMESTAMP WITH TIME ZONE,
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    canceled_at TIMESTAMP WITH TIME ZONE,
    ended_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB
);

-- Criar índices para subscriptions
CREATE INDEX IF NOT EXISTS idx_subscriptions_organization_id ON public.subscriptions (organization_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_subscription_id ON public.subscriptions (stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON public.subscriptions (status);

-- ==========================================
-- MIGRATION 3: Criar tabela invoices
-- ==========================================

CREATE TABLE IF NOT EXISTS public.invoices (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
    subscription_id uuid REFERENCES public.subscriptions(id) ON DELETE SET NULL,
    stripe_invoice_id TEXT UNIQUE NOT NULL,
    stripe_customer_id TEXT,
    amount_total NUMERIC NOT NULL,
    amount_paid NUMERIC NOT NULL DEFAULT 0,
    amount_due NUMERIC NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'eur',
    status TEXT NOT NULL DEFAULT 'draft',
    invoice_pdf TEXT,
    hosted_invoice_url TEXT,
    number TEXT,
    description TEXT,
    due_date TIMESTAMP WITH TIME ZONE,
    paid_at TIMESTAMP WITH TIME ZONE,
    period_start TIMESTAMP WITH TIME ZONE,
    period_end TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB
);

-- Criar índices para invoices
CREATE INDEX IF NOT EXISTS idx_invoices_organization_id ON public.invoices (organization_id);
CREATE INDEX IF NOT EXISTS idx_invoices_stripe_invoice_id ON public.invoices (stripe_invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON public.invoices (status);
CREATE INDEX IF NOT EXISTS idx_invoices_period_start_end ON public.invoices (period_start, period_end);

-- ==========================================
-- MIGRATION 4: Criar tabela webhook_logs
-- ==========================================

CREATE TABLE IF NOT EXISTS public.webhook_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id TEXT UNIQUE NOT NULL,
    event_type TEXT NOT NULL,
    payload JSONB NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    error_message TEXT,
    retries INTEGER DEFAULT 0,
    processed_at TIMESTAMP WITH TIME ZONE,
    processing_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar índices para webhook_logs
CREATE INDEX IF NOT EXISTS idx_webhook_logs_event_id ON public.webhook_logs (event_id);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_event_type ON public.webhook_logs (event_type);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_status ON public.webhook_logs (status);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_created_at ON public.webhook_logs (created_at);

-- ==========================================
-- RLS POLICIES
-- ==========================================

-- Habilitar RLS (se ainda não estiver)
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_logs ENABLE ROW LEVEL SECURITY;

-- Policies para subscriptions
DO $$ 
BEGIN
    -- Deletar policies antigas se existirem
    DROP POLICY IF EXISTS "Users can view their organization subscriptions" ON public.subscriptions;
    DROP POLICY IF EXISTS "Service role can manage subscriptions" ON public.subscriptions;
    
    -- Criar novas policies
    CREATE POLICY "Users can view their organization subscriptions" ON public.subscriptions
        FOR SELECT
        USING (
            organization_id IN (
                SELECT organization_id 
                FROM public.users 
                WHERE id = auth.uid()
            )
        );

    CREATE POLICY "Service role can manage subscriptions" ON public.subscriptions
        FOR ALL
        USING (true)
        WITH CHECK (true);
END $$;

-- Policies para invoices
DO $$ 
BEGIN
    DROP POLICY IF EXISTS "Users can view their organization invoices" ON public.invoices;
    DROP POLICY IF EXISTS "Service role can manage invoices" ON public.invoices;
    
    CREATE POLICY "Users can view their organization invoices" ON public.invoices
        FOR SELECT
        USING (
            organization_id IN (
                SELECT organization_id 
                FROM public.users 
                WHERE id = auth.uid()
            )
        );

    CREATE POLICY "Service role can manage invoices" ON public.invoices
        FOR ALL
        USING (true)
        WITH CHECK (true);
END $$;

-- Policies para webhook_logs (apenas service role)
DO $$ 
BEGIN
    DROP POLICY IF EXISTS "Service role can manage webhook logs" ON public.webhook_logs;
    
    CREATE POLICY "Service role can manage webhook logs" ON public.webhook_logs
        FOR ALL
        USING (true)
        WITH CHECK (true);
END $$;

-- ==========================================
-- CONCLUÍDO!
-- ==========================================

SELECT 'Migrations do Stripe aplicadas com sucesso!' AS status;

