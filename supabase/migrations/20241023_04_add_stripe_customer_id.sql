-- Adicionar stripe_customer_id na tabela users
-- Migration: 20241023_04_add_stripe_customer_id
-- Descrição: Sincronizar users com Stripe Customers

-- Adicionar coluna stripe_customer_id
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT UNIQUE;

-- Criar índice para performance
CREATE INDEX IF NOT EXISTS idx_users_stripe_customer_id 
ON public.users(stripe_customer_id) 
WHERE stripe_customer_id IS NOT NULL;

-- Comentários
COMMENT ON COLUMN public.users.stripe_customer_id IS 'ID do customer no Stripe (cus_...)';

