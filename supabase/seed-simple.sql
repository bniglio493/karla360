-- Seed simplificado para teste de follow-up
-- Inserir contatos de teste
INSERT INTO contacts (id, name, email, phone, organization_id, created_by, updated_by) VALUES
  ('00000000-0000-0000-0000-000000000010', 'João Silva', 'joao@email.com', '+5511999999999', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004'),
  ('00000000-0000-0000-0000-000000000011', 'Maria Santos', 'maria@email.com', '+5511888888888', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004'),
  ('00000000-0000-0000-0000-000000000012', 'Carlos Mendes', 'carlos@email.com', '+5511555555555', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004'),
  ('00000000-0000-0000-0000-000000000013', 'Fernanda Lima', 'fernanda@email.com', '+5511444444444', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004'),
  ('00000000-0000-0000-0000-000000000014', 'Roberto Silva', 'roberto@email.com', '+5511333333333', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004')
ON CONFLICT (id) DO NOTHING;

-- Inserir leads de teste com follow-ups
INSERT INTO leads (
  id,
  organization_id,
  contact_id,
  source,
  status,
  score,
  intent,
  ai_summary,
  created_by,
  updated_by,
  full_name,
  phone_whatsapp,
  email,
  lead_source,
  search_objective,
  property_type,
  min_price,
  max_price,
  buyer_status,
  purchase_timeline,
  payment_method,
  specific_details,
  pipeline_stage,
  next_action,
  follow_up_date,
  lead_score,
  sentiment_analysis,
  last_ai_action,
  last_ai_action_date,
  ai_action_count,
  ai_action_history
) VALUES
  -- Lead com follow-up em 2 horas (urgente)
  ('00000000-0000-0000-0000-000000000020', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000010', 'Chatbot IA', 'NEW', 85, 'BUY', 'Lead gerado automaticamente pelo chatbot', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', 'João Silva', '+5511999999999', 'joao@email.com', 'Chatbot IA', 'Comprar', 'Apartamento', 300000, 500000, '1ª Viagem', 'Curto Prazo (90 dias)', 'Financiamento', 'Interessado em apartamento de 2 quartos', 'new', 'Ligar', NOW() + INTERVAL '2 hours', 85, 'positive', 'created', NOW(), 1, '[{"action": "created", "timestamp": "2024-01-15T10:30:00Z", "details": "Lead criado automaticamente pelo chatbot"}]'),
  
  -- Lead com follow-up em 1 dia
  ('00000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'IA Automática', 'NEW', 90, 'RENT', 'Lead qualificado pela IA', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', 'Maria Santos', '+5511888888888', 'maria@email.com', 'IA Automática', 'Alugar', 'Casa', 2000, 3500, 'Experiente', 'Imediato', 'À vista', 'Procura casa próxima ao trabalho', 'new', 'Enviar propostas', NOW() + INTERVAL '1 day', 90, 'positive', 'created', NOW(), 1, '[{"action": "created", "timestamp": "2024-01-15T11:15:00Z", "details": "Lead qualificado automaticamente pela IA"}]'),
  
  -- Lead com follow-up em 30 minutos (muito urgente)
  ('00000000-0000-0000-0000-000000000022', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000012', 'WhatsApp', 'NEGOTIATION', 95, 'BUY', 'Lead em negociação avançada', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', 'Carlos Mendes', '+5511555555555', 'carlos@email.com', 'WhatsApp', 'Comprar', 'Apartamento', 800000, 1200000, 'Experiente', 'Imediato', 'Financiamento', 'Pronto para fechar negócio', 'negotiation', 'Fechar negócio', NOW() + INTERVAL '30 minutes', 95, 'positive', 'status_changed', NOW(), 2, '[{"action": "created", "timestamp": "2024-01-15T12:00:00Z", "details": "Lead criado via WhatsApp"}, {"action": "status_changed", "timestamp": "2024-01-15T12:30:00Z", "details": "Status alterado para NEGOTIATION pela IA"}]'),
  
  -- Lead com follow-up em 6 horas
  ('00000000-0000-0000-0000-000000000023', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000013', 'Site', 'QUALIFIED', 75, 'RENT', 'Lead qualificado para aluguel', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', 'Fernanda Lima', '+5511444444444', 'fernanda@email.com', 'Site', 'Alugar', 'Casa', 3000, 5000, '1ª Viagem', 'Curto Prazo (90 dias)', 'À vista', 'Procura casa para morar', 'qualified', 'Mostrar imóveis', NOW() + INTERVAL '6 hours', 75, 'neutral', null, null, 0, '[]'),
  
  -- Lead com follow-up em 2 dias
  ('00000000-0000-0000-0000-000000000024', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000014', 'IA Automática', 'NEW', 88, 'INVEST', 'Lead de investimento qualificado pela IA', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', 'Roberto Silva', '+5511333333333', 'roberto@email.com', 'IA Automática', 'Investir', 'Apartamento', 500000, 1000000, 'Investidor', 'Médio Prazo (6 meses)', 'À vista', 'Procura apartamento para investimento', 'new', 'Enviar relatório', NOW() + INTERVAL '2 days', 88, 'positive', 'created', NOW(), 1, '[{"action": "created", "timestamp": "2024-01-15T14:20:00Z", "details": "Lead de investimento qualificado automaticamente pela IA"}]'),
  
  -- Lead sem follow-up
  ('00000000-0000-0000-0000-000000000025', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000010', 'Indicação', 'QUALIFIED', 80, 'BUY', 'Lead qualificado pelo agente', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', 'Ana Oliveira', '+5511666666666', 'ana@email.com', 'Indicação', 'Comprar', 'Casa', 600000, 900000, '2ª Viagem', 'Curto Prazo (90 dias)', 'Financiamento', 'Procura casa para família', 'qualified', 'Aguardar retorno', null, 80, 'positive', null, null, 0, '[]'),
  
  -- Lead com follow-up atrasado
  ('00000000-0000-0000-0000-000000000026', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'Site', 'NEW', 70, 'INVEST', 'Lead cadastrado manualmente', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', 'Pedro Costa', '+5511777777777', 'pedro@email.com', 'Site', 'Investir', 'Apartamento', 400000, 800000, 'Investidor', 'Médio Prazo (6 meses)', 'Financiamento', 'Interessado em investimento imobiliário', 'new', 'Ligar urgente', NOW() - INTERVAL '2 hours', 70, 'neutral', null, null, 0, '[]')
ON CONFLICT (id) DO NOTHING;
