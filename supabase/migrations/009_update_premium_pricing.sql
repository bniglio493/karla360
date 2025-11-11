-- Migration: 009_update_premium_pricing.sql
-- Description: Atualiza preços premium para Imobiliária e Broker
-- Date: 2025-01-13

-- Atualizar preços dos tipos de assinatura para valores premium
UPDATE subscription_types 
SET pricing = '{"monthly": 997, "yearly": 9970, "currency": "EUR"}'
WHERE type = 'IMOBILIARIA';

UPDATE subscription_types 
SET pricing = '{"monthly": 3997, "yearly": 39970, "currency": "EUR"}'
WHERE type = 'BROKER';
