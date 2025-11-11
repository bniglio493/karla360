-- Seed simplificado para teste de follow-up
-- Inserir organização de teste
INSERT INTO organizations (id, name, slug, created_by, updated_by) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Imobiliária Teste', 'imobiliaria-teste', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004')
ON CONFLICT (id) DO NOTHING;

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

-- =============================================================
-- PLANEJAMENTO 90 DIAS - BLUEPRINT PADRÃO PARA CORRETORES
-- =============================================================

-- Metas principais do ciclo (90 dias)
INSERT INTO user_goals (
  id,
  user_id,
  organization_id,
  title,
  description,
  target_value,
  current_value,
  unit,
  period_type,
  start_date,
  end_date,
  is_active
) VALUES
  ('00000000-0000-0000-0000-000000110000', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Plano 90 Dias - Receita', 'Gerar previsibilidade de uma venda qualificada por mês com ticket médio de 300 mil.', 900000, 0, 'currency', 'QUARTERLY', CURRENT_DATE, CURRENT_DATE + INTERVAL '90 days', true),
  ('00000000-0000-0000-0000-000000110001', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Plano 90 Dias - Leads Qualificados', 'Manter funil cheio com leads pré-qualificados provenientes de canais digitais e indicações.', 120, 0, 'number', 'QUARTERLY', CURRENT_DATE, CURRENT_DATE + INTERVAL '90 days', true),
  ('00000000-0000-0000-0000-000000110002', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Plano 90 Dias - Visitas Guiadas', 'Agendar visitas presenciais ou virtuais suficientes para sustentar uma venda por mês.', 45, 0, 'number', 'QUARTERLY', CURRENT_DATE, CURRENT_DATE + INTERVAL '90 days', true)
ON CONFLICT (id) DO NOTHING;

-- Sprints do ciclo trimestral
INSERT INTO sprints (
  id,
  user_id,
  organization_id,
  title,
  description,
  start_date,
  end_date,
  status,
  progress,
  is_active
) VALUES
  ('00000000-0000-0000-0000-000000120000', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Sprint 1 • Autoridade e Topo de Funil', 'Construir presença digital forte, lançar anúncios base e ativar networking local.', CURRENT_DATE, CURRENT_DATE + INTERVAL '29 days', 'active', 0, true),
  ('00000000-0000-0000-0000-000000120001', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Sprint 2 • Conversão e Visitas', 'Otimizar campanhas, intensificar follow-up assistido por IA e gerar visitas qualificadas.', CURRENT_DATE + INTERVAL '30 days', CURRENT_DATE + INTERVAL '59 days', 'pending', 0, true),
  ('00000000-0000-0000-0000-000000120002', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Sprint 3 • Fechamento e Pós-Venda', 'Focar em propostas, negociação consultiva e fidelização de quem já avançou no funil.', CURRENT_DATE + INTERVAL '60 days', CURRENT_DATE + INTERVAL '89 days', 'pending', 0, true)
ON CONFLICT (id) DO NOTHING;

-- Tarefas estruturantes de cada sprint
INSERT INTO sprint_tasks (
  id,
  sprint_id,
  user_id,
  organization_id,
  title,
  description,
  status,
  priority,
  estimated_time,
  due_date,
  sort_order
) VALUES
  -- Sprint 1
  ('00000000-0000-0000-0000-000000130000', '00000000-0000-0000-0000-000000120000', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Mapear persona ideal e proposta de valor', 'Definir perfis-alvo, dores e argumentos consultivos alinhados ao mercado local.', 'pending', 'high', '3h', CURRENT_DATE + INTERVAL '2 days', 0),
  ('00000000-0000-0000-0000-000000130001', '00000000-0000-0000-0000-000000120000', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Montar calendário editorial omnicanal', 'Planejar 12 peças para Instagram, LinkedIn, TikTok e e-mail semanal.', 'pending', 'high', '4h', CURRENT_DATE + INTERVAL '5 days', 1),
  ('00000000-0000-0000-0000-000000130002', '00000000-0000-0000-0000-000000120000', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Configurar campanhas Meta Ads de geração de leads', 'Criar conjunto Always-On com criativos para imóveis destaque + remarketing.', 'pending', 'high', '5h', CURRENT_DATE + INTERVAL '7 days', 2),
  ('00000000-0000-0000-0000-000000130003', '00000000-0000-0000-0000-000000120000', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Ativar automação de qualificação com IA Karla360', 'Personalizar roteiros de triagem, agendamento automático e etiquetagem.', 'pending', 'medium', '3h', CURRENT_DATE + INTERVAL '10 days', 3),
  ('00000000-0000-0000-0000-000000130004', '00000000-0000-0000-0000-000000120000', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Organizar networking estratégico', 'Reservar cafés, eventos ou visitas a imobiliárias parceiras (3 encontros).', 'pending', 'medium', '2h', CURRENT_DATE + INTERVAL '14 days', 4),
  -- Sprint 2
  ('00000000-0000-0000-0000-000000130010', '00000000-0000-0000-0000-000000120001', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Otimizar campanhas com base nos primeiros 30 dias', 'Ajustar verba, públicos Lookalike e landing pages com resultados reais.', 'pending', 'high', '4h', CURRENT_DATE + INTERVAL '35 days', 0),
  ('00000000-0000-0000-0000-000000130011', '00000000-0000-0000-0000-000000120001', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Realizar roleplays semanais com scripts IA', 'Treinar objeções e posicionamento consultivo com feedback gravado.', 'pending', 'medium', '2h', CURRENT_DATE + INTERVAL '38 days', 1),
  ('00000000-0000-0000-0000-000000130012', '00000000-0000-0000-0000-000000120001', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Planejar evento aberto / open house', 'Definir imóvel âncora, lista VIP e plano de convites multicanal.', 'pending', 'high', '5h', CURRENT_DATE + INTERVAL '42 days', 2),
  ('00000000-0000-0000-0000-000000130013', '00000000-0000-0000-0000-000000120001', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Implantar playbook follow-up 24h multi-toque', 'Sequências via WhatsApp, ligação e e-mail automatizadas pelo Karla360.', 'pending', 'high', '3h', CURRENT_DATE + INTERVAL '45 days', 3),
  ('00000000-0000-0000-0000-000000130014', '00000000-0000-0000-0000-000000120001', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Produzir conteúdo de prova social e estudos de caso', 'Coletar depoimentos, filmar bastidores de visitas e publicar semanalmente.', 'pending', 'medium', '4h', CURRENT_DATE + INTERVAL '48 days', 4),
  -- Sprint 3
  ('00000000-0000-0000-0000-000000130020', '00000000-0000-0000-0000-000000120002', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Rodar mutirão de revisita com potenciais compradores', 'Reativar leads quentes, agendar visitas VIP e reforçar urgência.', 'pending', 'high', '4h', CURRENT_DATE + INTERVAL '66 days', 0),
  ('00000000-0000-0000-0000-000000130021', '00000000-0000-0000-0000-000000120002', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Criar pacotes financeiros com parceiros', 'Enviar simulações de financiamento, escrituras e benefícios exclusivos.', 'pending', 'medium', '3h', CURRENT_DATE + INTERVAL '70 days', 1),
  ('00000000-0000-0000-0000-000000130022', '00000000-0000-0000-0000-000000120002', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Negociação consultiva assistida por IA', 'Utilizar assistente para sugerir argumentos, âncoras e follow-ups personalizados.', 'pending', 'high', '2h', CURRENT_DATE + INTERVAL '74 days', 2),
  ('00000000-0000-0000-0000-000000130023', '00000000-0000-0000-0000-000000120002', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Programa de indicação pós-venda', 'Criar sequência de 3 touchpoints pós-fechamento pedindo recomendações.', 'pending', 'medium', '2h', CURRENT_DATE + INTERVAL '82 days', 3),
  ('00000000-0000-0000-0000-000000130024', '00000000-0000-0000-0000-000000120002', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Revisar métricas e ajustar plano Q2', 'Consolidar aprendizados, CAC, conversão e roadmap de melhorias.', 'pending', 'medium', '4h', CURRENT_DATE + INTERVAL '88 days', 4)
ON CONFLICT (id) DO NOTHING;

-- Rotina diária base apoiada por IA
INSERT INTO daily_tasks (
  id,
  user_id,
  organization_id,
  title,
  description,
  category,
  status,
  priority,
  estimated_time,
  due_date
) VALUES
  ('00000000-0000-0000-0000-000000140000', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Prospectar 10 novos contatos estratégicos', 'LinkedIn, grupos locais e indicações do CRM. Registrar notas rápidas.', 'prospecting', 'pending', 'high', '45m', CURRENT_DATE),
  ('00000000-0000-0000-0000-000000140001', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Disparar follow-up com script IA para leads mornos', 'Utilizar sequências Karla360 (voz + WhatsApp) com CTA de visita.', 'follow_up', 'pending', 'high', '1h', CURRENT_DATE),
  ('00000000-0000-0000-0000-000000140002', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Publicar conteúdo rápido nos stories e reels', 'Mostrar bastidores, clientes atendidos e gatilho de urgência.', 'marketing', 'pending', 'medium', '30m', CURRENT_DATE),
  ('00000000-0000-0000-0000-000000140003', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Atualizar pipeline e tarefas no CRM', 'Validar status, registrar feedback das visitas e ajustar próximos passos.', 'admin', 'pending', 'medium', '20m', CURRENT_DATE)
ON CONFLICT (id) DO NOTHING;

-- Recomendações iniciais de IA
INSERT INTO ai_recommendations (
  id,
  user_id,
  organization_id,
  type,
  title,
  description,
  impact,
  effort,
  estimated_improvement,
  status
) VALUES
  ('00000000-0000-0000-0000-000000150000', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'strategy', 'Segmentar campanha Google focada em intenção local', 'Ativar grupo "comprar apartamento T2 Porto" com anúncios responsivos e CTA para tour virtual.', 'high', 'medium', '+18% leads qualificados', 'pending'),
  ('00000000-0000-0000-0000-000000150001', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'optimization', 'Replanejar janelas de ligações', 'Dados mostram maior resposta entre 11h-13h e 17h-19h. Ajuste agendas automáticas da IA.', 'medium', 'low', '+12% conversão em visitas', 'pending'),
  ('00000000-0000-0000-0000-000000150002', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'automation', 'Ativar sequência multicanal 3 toques', 'Configurar fluxo IA (voz + WhatsApp + e-mail) para leads que não respondem em 48h.', 'high', 'medium', '+22% reativação de oportunidades', 'pending')
ON CONFLICT (id) DO NOTHING;

-- Métricas-chave por sprint
INSERT INTO sprint_metrics (
  id,
  sprint_id,
  user_id,
  organization_id,
  metric_name,
  target_value,
  current_value,
  unit
) VALUES
  ('00000000-0000-0000-0000-000000160000', '00000000-0000-0000-0000-000000120000', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'leads_topo_funil', 60, 0, 'number'),
  ('00000000-0000-0000-0000-000000160001', '00000000-0000-0000-0000-000000120001', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'visitas_qualificadas', 20, 0, 'number'),
  ('00000000-0000-0000-0000-000000160002', '00000000-0000-0000-0000-000000120002', '00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'propostas_fechadas', 3, 0, 'number')
ON CONFLICT (id) DO NOTHING;
