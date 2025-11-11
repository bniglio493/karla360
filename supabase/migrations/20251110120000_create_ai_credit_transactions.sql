-- Create AI credit transactions table and aggregated view for admin credit control

CREATE TABLE IF NOT EXISTS public.ai_credit_transactions (
    id uuid PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id uuid REFERENCES public.users(id),
    credit_change numeric(12,4) NOT NULL,
    credit_type text NOT NULL CHECK (credit_type IN ('purchase', 'bonus', 'usage', 'adjustment')),
    description text,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamptz DEFAULT now(),
    created_by uuid REFERENCES public.users(id)
);

COMMENT ON TABLE public.ai_credit_transactions IS 'Tracks credit additions and consumption per organization';
COMMENT ON COLUMN public.ai_credit_transactions.credit_change IS 'Positive values add credits, negative values consume credits';

CREATE INDEX IF NOT EXISTS idx_ai_credit_transactions_org ON public.ai_credit_transactions (organization_id);
CREATE INDEX IF NOT EXISTS idx_ai_credit_transactions_created_at ON public.ai_credit_transactions (created_at DESC);

ALTER TABLE public.ai_credit_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their organization credit transactions"
    ON public.ai_credit_transactions
    FOR SELECT
    TO authenticated
    USING (
        organization_id IN (
            SELECT memberships.organization_id
            FROM public.memberships
            WHERE memberships.user_id = auth.uid()
        )
    );

-- Aggregated view with balances per organization
CREATE OR REPLACE VIEW public.ai_credit_balances AS
SELECT
    o.id AS organization_id,
    o.name AS organization_name,
    COALESCE(SUM(CASE WHEN t.credit_change > 0 THEN t.credit_change ELSE 0 END), 0)::numeric(14,4) AS credits_purchased,
    COALESCE(SUM(CASE WHEN t.credit_change < 0 THEN -t.credit_change ELSE 0 END), 0)::numeric(14,4) AS credits_used,
    COALESCE(SUM(t.credit_change), 0)::numeric(14,4) AS credits_remaining,
    MAX(t.created_at) FILTER (WHERE t.credit_change > 0) AS last_purchase_at,
    MAX(t.created_at) FILTER (WHERE t.credit_change < 0) AS last_usage_at,
    MAX(t.created_at) AS last_transaction_at,
    COUNT(t.id) AS total_transactions
FROM public.organizations o
LEFT JOIN public.ai_credit_transactions t ON t.organization_id = o.id
GROUP BY o.id, o.name;

COMMENT ON VIEW public.ai_credit_balances IS 'Aggregated credit balances per organization for admin dashboards';

GRANT SELECT ON public.ai_credit_balances TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_credit_transactions TO service_role;
GRANT SELECT ON public.ai_credit_transactions TO authenticated;



