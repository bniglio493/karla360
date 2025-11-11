-- Migration: 008_update_pricing_euros.sql
-- Description: Atualiza preços para euros e foco no mercado europeu
-- Date: 2025-01-13

-- Atualizar preços dos tipos de assinatura para euros
UPDATE subscription_types 
SET pricing = '{"monthly": 67, "yearly": 670, "currency": "EUR"}'
WHERE type = 'CORRETOR';

UPDATE subscription_types 
SET pricing = '{"monthly": 147, "yearly": 1470, "currency": "EUR"}'
WHERE type = 'IMOBILIARIA';

UPDATE subscription_types 
SET pricing = '{"monthly": 297, "yearly": 2970, "currency": "EUR"}'
WHERE type = 'BROKER';

-- Atualizar descrições para foco europeu
UPDATE subscription_types 
SET description = 'Plano para corretores individuais na Europa'
WHERE type = 'CORRETOR';

UPDATE subscription_types 
SET description = 'Plano para imobiliárias europeias com grupos de liderança'
WHERE type = 'IMOBILIARIA';

UPDATE subscription_types 
SET description = 'Plano para brokers europeus que gerenciam múltiplas imobiliárias'
WHERE type = 'BROKER';

-- Adicionar features específicas para Europa
UPDATE subscription_types 
SET features = '{"crm": true, "leads": true, "properties": true, "calendar": true, "basic_analytics": true, "whatsapp": true, "gdpr_compliance": true, "portuguese_support": true}'
WHERE type = 'CORRETOR';

UPDATE subscription_types 
SET features = '{"crm": true, "leads": true, "properties": true, "calendar": true, "analytics": true, "whatsapp": true, "instagram": true, "email": true, "leadership_groups": true, "user_management": true, "gdpr_compliance": true, "portuguese_support": true}'
WHERE type = 'IMOBILIARIA';

UPDATE subscription_types 
SET features = '{"crm": true, "leads": true, "properties": true, "calendar": true, "analytics": true, "whatsapp": true, "instagram": true, "email": true, "broker_management": true, "multi_organization": true, "consolidated_reports": true, "user_management": true, "gdpr_compliance": true, "portuguese_support": true}'
WHERE type = 'BROKER';
