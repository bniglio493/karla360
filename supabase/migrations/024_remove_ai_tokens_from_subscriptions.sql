-- Migration: 024_remove_ai_tokens_from_subscriptions.sql
-- Description: Remove configurações de LLMs das versões de assinatura (Corretor, Imobiliária, Broker)
-- Date: 2025-01-12

-- Remove ai_tokens from subscription types limits
UPDATE subscription_types 
SET limits = limits - 'ai_tokens'
WHERE type IN ('CORRETOR', 'IMOBILIARIA', 'BROKER');

-- Remove ai_tokens_per_month from subscription_limits table
DELETE FROM subscription_limits 
WHERE limit_name = 'ai_tokens_per_month' 
AND subscription_type_id IN (
  SELECT id FROM subscription_types 
  WHERE type IN ('CORRETOR', 'IMOBILIARIA', 'BROKER')
);

-- Add comment explaining the change
COMMENT ON TABLE subscription_types IS 'Subscription types without AI token limits - AI configuration is now admin-only';
