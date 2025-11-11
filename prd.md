# PRD: Karla360 - Hub Imobiliário IA-First

## 1. visão geral do produto

### 1.1 título do documento e versão
- PRD: Karla360 - Hub Imobiliário IA-First
- Versão: 1.0.0

### 1.2 resumo do produto

O Karla360 é uma plataforma SaaS imobiliária completa que revoluciona a gestão de leads e vendas no setor imobiliário através de inteligência artificial, automação e experiência do usuário otimizada. A plataforma oferece um CRM omnichannel integrado com WhatsApp, sistema de mensagens em tempo real, analytics avançados e gamificação para aumentar a taxa de conversão em até 35%.

A solução atende três tipos principais de usuários: Corretores individuais, Imobiliárias que gerenciam grupos de liderança, e Brokers que administram múltiplas imobiliárias. Cada tipo possui dashboards específicos, permissões hierárquicas e funcionalidades personalizadas para suas necessidades operacionais.

A plataforma integra múltiplos provedores de IA (OpenAI, Anthropic, Google AI) para scoring automático de leads, análise de sentimentos, recomendações inteligentes e chatbot de suporte 24/7, proporcionando uma experiência completa e automatizada para profissionais do mercado imobiliário.

## 2. objetivos

### 2.1 objetivos de negócio
- Aumentar a taxa de conversão de leads em 35% através de automação inteligente
- Reduzir o tempo de qualificação de leads em 60% com IA
- Centralizar todas as comunicações em uma única plataforma omnichannel
- Escalar o negócio através de três modelos de assinatura (Corretor, Imobiliária, Broker)
- Reduzir custos operacionais em 40% com automação de processos
- Aumentar a retenção de clientes em 50% com gamificação e engajamento
- Estabelecer liderança no mercado imobiliário brasileiro com tecnologia IA-first

### 2.2 objetivos do usuário
- Gerenciar leads de forma eficiente e organizada em pipeline visual
- Automatizar follow-ups e qualificação de prospects
- Centralizar todas as comunicações (WhatsApp, Instagram, Email) em um local
- Acessar insights e analytics em tempo real para tomada de decisão
- Colaborar com equipes através de sistema hierárquico de permissões
- Aumentar vendas através de recomendações inteligentes de IA
- Reduzir trabalho manual e focar em atividades de alto valor
- Acompanhar performance individual e de equipe através de gamificação

### 2.3 não-objetivos
- Não substituir completamente o relacionamento humano no processo de vendas
- Não ser uma plataforma de gestão de propriedades (foco em leads e vendas)
- Não competir diretamente com CRMs genéricos (especialização imobiliária)
- Não ser uma solução mobile-first (web-first com PWA)
- Não implementar funcionalidades de contabilidade ou financeiro avançado
- Não ser uma plataforma de marketing digital (integração com ferramentas existentes)
- Não substituir sistemas de assinatura de contratos (integração com ferramentas especializadas)

## 3. pessoas de usuário

### 3.1 principais tipos de usuário
- Corretor Individual
- Proprietário de Imobiliária
- Broker (Administrador de múltiplas imobiliárias)
- Líder de Grupo (Gerente de equipe de corretores)
- Assistente de Vendas
- Administrador do Sistema

### 3.2 detalhes básicos das pessoas
- **Corretor Individual**: Profissional autônomo que trabalha com vendas imobiliárias e precisa gerenciar seus próprios leads e clientes
- **Proprietário de Imobiliária**: Empresário que possui uma imobiliária e gerencia equipes de corretores, necessitando visão consolidada e controle hierárquico
- **Broker**: Executivo que administra múltiplas imobiliárias e precisa de visão macro do negócio com métricas consolidadas
- **Líder de Grupo**: Gerente intermediário que coordena um grupo específico de corretores dentro de uma imobiliária
- **Assistente de Vendas**: Profissional de apoio que auxilia corretores com tarefas administrativas e qualificação inicial de leads
- **Administrador do Sistema**: Responsável técnico pela configuração, manutenção e suporte da plataforma

### 3.3 acesso baseado em papéis
- **BROKER**: Acesso total ao sistema, gestão de múltiplas imobiliárias, relatórios consolidados, controle de assinaturas e billing
- **IMOBILIARIA_OWNER**: Gestão da própria imobiliária, grupos de liderança, corretores, relatórios da imobiliária e configurações
- **LEADERSHIP_GROUP**: Gestão do grupo de corretores, relatórios do grupo, ranking interno e acompanhamento de performance
- **CORRETOR**: Gestão individual de leads, CRM pessoal, mensagens, agenda e relatórios pessoais
- **ASSISTANT**: Acesso limitado para suporte administrativo, visualização de leads e tarefas atribuídas
- **VIEWER**: Apenas visualização de dados sem permissão de edição

## 4. requisitos eficientes

### 4.1 autenticação e segurança (Prioridade: Alta)
- Sistema de login/logout com Supabase Auth
- Middleware de proteção de rotas privadas
- Redirecionamento inteligente baseado no tipo de usuário
- Sessão persistente com cookies seguros
- Row Level Security (RLS) para isolamento de dados
- Controle de permissões hierárquico por tipo de assinatura

### 4.2 sistema CRM omnichannel (Prioridade: Alta)
- Pipeline Kanban visual e interativo para gestão de leads
- Gestão completa de leads com 22 campos detalhados
- Sistema de mensagens unificado (WhatsApp, Instagram, Email)
- Histórico completo de interações por lead
- Automação de follow-ups e lembretes
- Sistema de tags e categorização inteligente
- Drag and drop para mudança de status de leads

### 4.3 integração com IA (Prioridade: Alta)
- Múltiplos provedores de IA (OpenAI, Anthropic, Google AI)
- Scoring automático de leads com IA
- Análise de sentimentos em conversas
- Recomendações inteligentes baseadas em comportamento
- Chatbot de suporte 24/7 configurável
- Qualificação automática de leads
- Resumos automáticos de conversas

### 4.4 analytics e relatórios (Prioridade: Média)
- Dashboard de métricas em tempo real
- Funil de conversão detalhado
- Relatórios personalizáveis por tipo de usuário
- Exportação de dados (CSV, Excel, PDF)
- Gráficos interativos com Recharts
- Filtros avançados para análise
- Comparativos entre períodos e equipes

### 4.5 sistema de assinaturas (Prioridade: Média)
- Três tipos de assinatura (Corretor, Imobiliária, Broker)
- Billing hierárquico com Stripe
- Controle de limites por assinatura
- Upgrade/downgrade automático
- Gestão de usuários por nível hierárquico
- Convites por email por tipo de usuário

### 4.6 gamificação e engajamento (Prioridade: Baixa)
- Sistema de pontos e conquistas
- Rankings e competições internas
- Badges de performance
- Sistema de níveis progressivo
- Desafios e metas personalizadas
- Leaderboards por equipe

## 5. experiência do usuário

### 5.1 pontos de entrada e fluxo do primeiro acesso
- Landing page responsiva com call-to-action claro
- Página de login com opções de teste (usuários pré-configurados)
- Onboarding diferenciado por tipo de assinatura
- Tour guiado interativo para novos usuários
- Configuração inicial de perfil e preferências
- Redirecionamento automático para dashboard específico

### 5.2 experiência principal
- **Acesso ao Dashboard**: Usuário faz login e é redirecionado para dashboard específico baseado no tipo de assinatura
- **Navegação Intuitiva**: Sidebar dinâmica mostra apenas funcionalidades relevantes para o tipo de usuário
- **Gestão de Leads**: Interface Kanban permite visualizar e gerenciar leads de forma visual e intuitiva
- **Comunicação Unificada**: Inbox centralizado para todas as mensagens de diferentes canais
- **Analytics em Tempo Real**: Métricas e gráficos atualizados automaticamente para tomada de decisão
- **Colaboração Hierárquica**: Sistema de permissões permite colaboração eficiente entre diferentes níveis

### 5.3 recursos avançados e casos extremos
- Busca global unificada em todos os módulos
- Filtros avançados para análise detalhada
- Exportação de dados em múltiplos formatos
- Sistema de notificações em tempo real
- Modais e dialogs avançados para ações complexas
- Tour guiado para funcionalidades específicas
- Modo offline com sincronização automática

### 5.4 destaques de UI/UX
- Design responsivo com Tailwind CSS
- Tema claro/escuro com next-themes
- Componentes reutilizáveis com Radix UI
- Animações suaves com Framer Motion
- Layout fixo sem rolagem horizontal
- Performance otimizada com GPU acceleration
- Acessibilidade WCAG 2.1 AA completa

## 6. narrativa

Maria é uma corretora experiente que trabalha há 10 anos no mercado imobiliário e sempre lutou para gerenciar seus leads de forma eficiente, perdendo oportunidades por falta de organização e follow-up adequado. Ela encontra o Karla360 e descobre uma plataforma que centraliza todas suas comunicações, automatiza a qualificação de leads com IA e oferece insights valiosos para aumentar suas vendas. Com o sistema de gamificação e analytics em tempo real, Maria consegue aumentar sua taxa de conversão em 35% e finalmente ter controle total sobre seu pipeline de vendas, transformando sua carreira e resultados.

## 7. métricas de sucesso

### 7.1 orientações centradas no usuário
- Taxa de conversão de leads aumentada em 35%
- Tempo de qualificação de leads reduzido em 60%
- Satisfação do usuário (NPS) acima de 8.0
- Tempo de onboarding reduzido para menos de 10 minutos
- Taxa de retenção de usuários acima de 85%
- Frequência de uso diária acima de 70%
- Redução de 50% no tempo gasto em tarefas administrativas

### 7.2 métricas de negócio
- Receita recorrente mensal (MRR) crescente
- Churn rate abaixo de 5% mensal
- Customer Acquisition Cost (CAC) otimizado
- Lifetime Value (LTV) aumentado
- Taxa de conversão de trial para pago acima de 25%
- Número de assinaturas ativas crescente
- Market share no segmento imobiliário brasileiro

### 7.3 métricas técnicas
- Uptime da plataforma acima de 99.9%
- Tempo de resposta da API abaixo de 200ms
- Core Web Vitals otimizados (LCP < 2.5s, FID < 100ms, CLS < 0.1)
- Cobertura de testes acima de 80%
- Zero vulnerabilidades de segurança críticas
- Performance score no Lighthouse acima de 90
- Tempo de carregamento inicial abaixo de 3 segundos

## 8. considerações técnicas

### 8.1 pontos de integração
- Supabase para banco de dados e autenticação
- Stripe para processamento de pagamentos
- WhatsApp Cloud API para mensagens
- OpenAI, Anthropic e Google AI para funcionalidades de IA
- Meta/Google CAPI para analytics avançados
- Resend para envio de emails transacionais
- Zapier para automações externas

### 8.2 armazenamento de dados e privacidade
- Row Level Security (RLS) para isolamento de dados por organização
- Criptografia de dados sensíveis em trânsito e em repouso
- Conformidade com LGPD para dados pessoais
- Backup automático e recuperação de desastres
- Política de retenção de dados configurável
- Auditoria de acesso e modificações
- Anonimização de dados para analytics

### 8.3 escalabilidade e desempenho
- Arquitetura serverless com Next.js 14
- CDN global para assets estáticos
- Cache inteligente com Redis
- Paginação automática para grandes volumes
- Lazy loading de componentes e dados
- Otimização de queries de banco de dados
- Monitoramento de performance em tempo real

### 8.4 desafios potenciais
- Complexidade da hierarquia de permissões entre tipos de assinatura
- Sincronização de dados em tempo real entre múltiplos usuários
- Integração com múltiplos provedores de IA
- Performance com grandes volumes de leads e mensagens
- Migração de dados de sistemas legados
- Manutenção da segurança em ambiente multi-tenant
- Custos de infraestrutura com crescimento da base de usuários

## 9. marcos e sequenciamento

### 9.1 estimativa do projeto
- Pequeno: 2-4 semanas (funcionalidades básicas)
- Médio: 8-12 semanas (sistema completo)
- Grande: 16-20 semanas (plataforma enterprise)

### 9.2 tamanho e composição da equipe
- Equipe Média: 4-6 pessoas no total
- 1 Gerente de produto, 2-3 engenheiros full-stack, 1 designer UX/UI, 1 especialista em QA, 1 especialista em IA

### 9.3 fases sugeridas
- **Fase 1**: Desenvolvimento do sistema CRM básico e autenticação (4 semanas)
  - Entregáveis chave: Pipeline Kanban, gestão de leads, sistema de login, dashboard básico
- **Fase 2**: Integração com IA e sistema de mensagens (3 semanas)
  - Entregáveis chave: Scoring de leads com IA, inbox unificado, WhatsApp integration
- **Fase 3**: Analytics avançados e sistema de assinaturas (3 semanas)
  - Entregáveis chave: Dashboard de analytics, relatórios, billing com Stripe, três tipos de assinatura
- **Fase 4**: Gamificação e otimizações (2 semanas)
  - Entregáveis chave: Sistema de pontos, rankings, performance otimizada, testes E2E

## 10. histórias de usuário

### 10.1. autenticação e acesso ao sistema
**ID**: US-001
**Descrição**: Como usuário, quero fazer login no sistema para acessar minhas funcionalidades específicas baseadas no meu tipo de assinatura.
**Critérios de aceitação**:
- Sistema de login seguro com email e senha
- Redirecionamento automático para dashboard específico baseado no tipo de usuário
- Sessão persistente com logout automático por inatividade
- Proteção de rotas privadas com middleware
- Usuários de teste pré-configurados para demonstração

### 10.2. gestão de leads no pipeline kanban
**ID**: US-002
**Descrição**: Como corretor, quero visualizar e gerenciar meus leads em um pipeline visual para acompanhar o progresso das vendas.
**Critérios de aceitação**:
- Pipeline Kanban com colunas de status (Novos, Qualificados, Em Negociação, Fechados)
- Drag and drop para mover leads entre status
- Visualização de informações essenciais do lead no card
- Filtros por status, origem, data e outros critérios
- Busca rápida por nome, email ou telefone

### 10.3. cadastro e edição de leads
**ID**: US-003
**Descrição**: Como usuário, quero cadastrar e editar informações de leads para manter um banco de dados atualizado e completo.
**Critérios de aceitação**:
- Formulário com 22 campos detalhados do lead
- Validação em tempo real dos campos obrigatórios
- Salvamento automático de rascunhos
- Upload de anexos e documentos
- Sistema de tags para categorização
- Verificação de duplicatas antes do cadastro

### 10.4. comunicação unificada via inbox
**ID**: US-004
**Descrição**: Como usuário, quero centralizar todas minhas mensagens (WhatsApp, Instagram, Email) em um único local para não perder nenhuma conversa.
**Critérios de aceitação**:
- Inbox unificado com todas as conversas
- Threads organizadas por lead/contato
- Status de leitura e entrega das mensagens
- Resposta rápida diretamente do inbox
- Filtros por canal, status e data
- Notificações em tempo real de novas mensagens

### 10.5. scoring automático de leads com IA
**ID**: US-005
**Descrição**: Como usuário, quero que o sistema avalie automaticamente a qualidade dos meus leads usando IA para priorizar meus esforços de vendas.
**Critérios de aceitação**:
- Scoring automático baseado em múltiplos fatores
- Pontuação de 0-100 com classificação (Baixo, Médio, Alto, Muito Alto)
- Explicação do score com fatores considerados
- Atualização automática do score conforme interações
- Filtros e ordenação por score
- Alertas para leads de alta prioridade

### 10.6. visualização de analytics e métricas
**ID**: US-006
**Descrição**: Como usuário, quero visualizar métricas e analytics em tempo real para acompanhar minha performance e tomar decisões baseadas em dados.
**Critérios de aceitação**:
- Dashboard com métricas principais (leads, conversões, receita)
- Gráficos interativos com diferentes períodos
- Comparativos entre períodos anteriores
- Filtros por data, origem, status e outros critérios
- Exportação de relatórios em PDF, Excel e CSV
- Atualização automática dos dados

### 10.7. gestão de equipe e permissões hierárquicas
**ID**: US-007
**Descrição**: Como broker ou proprietário de imobiliária, quero gerenciar minha equipe com diferentes níveis de acesso para manter controle organizacional.
**Critérios de aceitação**:
- Criação e edição de usuários por nível hierárquico
- Atribuição de permissões específicas por usuário
- Visualização de performance individual e de equipe
- Convites por email com link de ativação
- Transferência de leads entre usuários
- Relatórios consolidados por nível

### 10.8. sistema de lembretes e follow-ups
**ID**: US-008
**Descrição**: Como usuário, quero configurar lembretes automáticos para follow-ups com leads para não perder oportunidades de venda.
**Critérios de aceitação**:
- Criação de lembretes por lead ou data
- Notificações por email e sistema
- Lembretes recorrentes configuráveis
- Priorização de lembretes por urgência
- Histórico de lembretes executados
- Integração com agenda/calendário

### 10.9. integração com WhatsApp Business
**ID**: US-009
**Descrição**: Como usuário, quero enviar e receber mensagens do WhatsApp diretamente na plataforma para centralizar minha comunicação.
**Critérios de aceitação**:
- Envio de mensagens de texto, imagens e documentos
- Recebimento de mensagens em tempo real
- Status de entrega e leitura das mensagens
- Respostas rápidas e templates personalizáveis
- Histórico completo de conversas
- Sincronização com contatos do WhatsApp

### 10.10. exportação de dados e relatórios
**ID**: US-010
**Descrição**: Como usuário, quero exportar dados de leads e relatórios em diferentes formatos para análise externa e backup.
**Critérios de aceitação**:
- Exportação em CSV, Excel e PDF
- Filtros personalizáveis antes da exportação
- Formatação automática de dados (moeda, data, etc.)
- Metadados incluídos no arquivo exportado
- Download direto no navegador
- Agendamento de exportações recorrentes

### 10.11. sistema de gamificação e engajamento
**ID**: US-011
**Descrição**: Como usuário, quero participar de um sistema de gamificação para me motivar e acompanhar minha performance de forma divertida.
**Critérios de aceitação**:
- Sistema de pontos baseado em ações (vendas, follow-ups, etc.)
- Badges e conquistas por marcos atingidos
- Ranking individual e de equipe
- Níveis progressivos com benefícios
- Desafios e metas personalizáveis
- Histórico de conquistas e progresso

### 10.12. configuração de perfil e preferências
**ID**: US-012
**Descrição**: Como usuário, quero personalizar meu perfil e configurações para adaptar a plataforma às minhas necessidades.
**Critérios de aceitação**:
- Edição de informações pessoais e profissionais
- Configuração de notificações por canal
- Personalização de tema (claro/escuro)
- Configuração de fuso horário e idioma
- Preferências de exibição de dados
- Configurações de privacidade e segurança

### 10.13. busca global e filtros avançados
**ID**: US-013
**Descrição**: Como usuário, quero buscar informações em toda a plataforma e aplicar filtros avançados para encontrar dados específicos rapidamente.
**Critérios de aceitação**:
- Busca unificada em leads, mensagens, atividades e documentos
- Filtros por múltiplos critérios simultaneamente
- Busca em tempo real com sugestões
- Histórico de buscas recentes
- Atalhos de teclado (Ctrl+K para busca)
- Resultados categorizados por tipo de conteúdo

### 10.14. sistema de suporte com chatbot IA
**ID**: US-014
**Descrição**: Como usuário, quero ter acesso a suporte 24/7 através de um chatbot inteligente para resolver dúvidas rapidamente.
**Critérios de aceitação**:
- Chatbot disponível em todas as páginas
- Respostas baseadas em base de conhecimento
- Escalação automática para suporte humano quando necessário
- Histórico de conversas de suporte
- Avaliação da qualidade do atendimento
- Suporte específico por tipo de assinatura

### 10.15. gestão de assinaturas e billing
**ID**: US-015
**Descrição**: Como usuário, quero gerenciar minha assinatura e pagamentos de forma transparente e segura.
**Critérios de aceitação**:
- Visualização do plano atual e limites
- Upgrade/downgrade de assinatura
- Histórico de pagamentos e faturas
- Métodos de pagamento seguros
- Notificações de vencimento e cobrança
- Cancelamento de assinatura com retenção

