-- Criar tabela subscriptions
-- Migration: 20241023_05_create_subscriptions
-- Descrição: Gerenciar assinaturas do Stripe

-- Criar tabela subscriptions
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE NOT NULL,
    stripe_subscription_id TEXT UNIQUE NOT NULL,
    stripe_customer_id TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('active', 'canceled', 'past_due', 'trialing', 'incomplete', 'incomplete_expired', 'unpaid')),
    plan_type TEXT NOT NULL, -- 'CORRETOR_BASIC', 'CORRETOR_PRO', 'CORRETOR_PREMIUM', etc
    price_id TEXT NOT NULL, -- ID do price no Stripe (price_...)
    product_id TEXT, -- ID do product no Stripe (prod_...)
    current_period_start TIMESTAMP WITH TIME ZONE,
    current_period_end TIMESTAMP WITH TIME ZONE,
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    canceled_at TIMESTAMP WITH TIME ZONE,
    trial_start TIMESTAMP WITH TIME ZONE,
    trial_end TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS para subscriptions
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Policy: Usuários podem ver subscriptions da sua organização
CREATE POLICY "Organization users can view subscriptions." ON public.subscriptions
  FOR SELECT USING (
    organization_id IN (
      SELECT m.organization_id FROM public.memberships m WHERE m.user_id = auth.uid()
    )
  );

-- Policy: Admins podem inserir subscriptions
CREATE POLICY "Organization admins can insert subscriptions." ON public.subscriptions
  FOR INSERT WITH CHECK (
    organization_id IN (
      SELECT m.organization_id FROM public.memberships m WHERE m.user_id = auth.uid() AND m.role IN ('ADMIN', 'BROKER', 'OWNER')
    )
  );

-- Policy: Admins podem atualizar subscriptions
CREATE POLICY "Organization admins can update subscriptions." ON public.subscriptions
  FOR UPDATE USING (
    organization_id IN (
      SELECT m.organization_id FROM public.memberships m WHERE m.user_id = auth.uid() AND m.role IN ('ADMIN', 'BROKER', 'OWNER')
    )
  );

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_subscriptions_org 
ON public.subscriptions(organization_id);

CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_sub 
ON public.subscriptions(stripe_subscription_id);

CREATE INDEX IF NOT EXISTS idx_subscriptions_status 
ON public.subscriptions(status);

CREATE INDEX IF NOT EXISTS idx_subscriptions_plan_type 
ON public.subscriptions(plan_type);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comentários
COMMENT ON TABLE public.subscriptions IS 'Assinaturas Stripe sincronizadas';
COMMENT ON COLUMN public.subscriptions.stripe_subscription_id IS 'ID da subscription no Stripe (sub_...)';
COMMENT ON COLUMN public.subscriptions.stripe_customer_id IS 'ID do customer no Stripe (cus_...)';
COMMENT ON COLUMN public.subscriptions.status IS 'Status da assinatura no Stripe';
COMMENT ON COLUMN public.subscriptions.plan_type IS 'Tipo de plano (CORRETOR_BASIC, IMOBILIARIA_STARTER, etc)';
COMMENT ON COLUMN public.subscriptions.cancel_at_period_end IS 'Se true, cancela no fim do período atual';

