# 🏠 Karla360 - Hub Imobiliário IA-First

SaaS imobiliário completo com IA, CRM omnichannel, analytics e gamificação. Aumente sua taxa de conversão em 35% com automação inteligente.

## ✨ Funcionalidades

### 🔐 Autenticação Completa
- **Login/Logout** com Supabase Auth
- **Middleware de proteção** de rotas privadas
- **Redirecionamento inteligente** pós-login
- **Sessão persistente** com cookies seguros
- **Usuários de teste** pré-configurados para desenvolvimento

### 🎨 Interface Moderna
- **Design responsivo** com Tailwind CSS
- **Tema claro/escuro** com next-themes
- **Componentes reutilizáveis** com Radix UI
- **Animações suaves** com Framer Motion
- **Layout fixo** sem rolagem horizontal
- **Menu lateral e header** sempre fixos
- **Performance otimizada** com GPU acceleration

### 📊 Dashboard Completo
- **Métricas em tempo real** com Recharts
- **Widgets interativos** e personalizáveis
- **Navegação intuitiva** com sidebar
- **Notificações** com react-hot-toast
- **Layout responsivo** para todos os dispositivos

### 🤖 Integração com IA
- **Múltiplos provedores** (OpenAI, Anthropic, Google AI)
- **Chat inteligente** para atendimento
- **Automação de respostas** personalizadas
- **Análise de sentimentos** dos leads
- **Scoring automático** de leads com IA
- **Recomendações inteligentes** baseadas em comportamento
- **Chatbot de suporte 24/7** com IA configurável
- **Sistema de tickets** automático
- **Base de conhecimento** inteligente

### 📱 CRM Omnichannel Completo
- **Pipeline Kanban** visual e interativo
- **Gestão completa de leads** (CRUD)
- **WhatsApp Business** integrado
- **Instagram** e redes sociais
- **Email marketing** automatizado
- **Sistema de mensagens** em tempo real
- **Conversas organizadas** por lead
- **Histórico completo** de interações

### 📈 Analytics Avançado
- **Dashboard de analytics** completo
- **Funil de conversão** detalhado
- **Métricas de performance** em tempo real
- **Relatórios personalizáveis**
- **Exportação de dados** (CSV, Excel, PDF)
- **Gráficos interativos** com Recharts
- **Filtros avançados** para análise

### 🔔 Sistema de Notificações
- **Notificações em tempo real** com Supabase
- **Sistema de lembretes** automáticos
- **Follow-ups** programados
- **Alertas de status** de leads
- **Painel de notificações** centralizado
- **Configurações personalizáveis**

### 📤 Exportação de Dados
- **Exportação CSV** com filtros
- **Exportação Excel** formatada
- **Exportação PDF** com relatórios
- **Filtros avançados** por data, status, origem
- **Dados personalizáveis** para exportação
- **Download direto** no navegador

### 🎮 Gamificação
- **Sistema de pontos** e conquistas
- **Rankings** e competições
- **Recompensas** por performance
- **Engajamento** da equipe
- **Badges** de conquistas
- **Sistema de níveis** progressivo

### 💬 Sistema de Mensagens
- **Inbox centralizado** para todas as conversas
- **Interface de chat** moderna
- **Mensagens em tempo real** com Supabase
- **Histórico completo** de conversas
- **Status de leitura** e entrega
- **Integração WhatsApp** nativa

## 🚀 Tecnologias

### Frontend
- **Next.js 14** - Framework React
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Estilização
- **Radix UI** - Componentes acessíveis
- **Framer Motion** - Animações
- **React Hook Form** - Formulários
- **Zustand** - Gerenciamento de estado

### Backend & Database
- **Supabase** - Backend-as-a-Service
- **PostgreSQL** - Banco de dados
- **Row Level Security** - Segurança
- **Real-time subscriptions** - Atualizações em tempo real

### Integrações
- **Stripe** - Pagamentos
- **WhatsApp Cloud API** - Mensagens
- **OpenAI/Anthropic** - IA
- **Resend** - Email
- **Zapier** - Automações

### 🎯 Sistema de Suporte IA
- **Chatbot 24/7** com IA configurável
- **Suporte específico** para Corretor, Imobiliária e Broker
- **Sistema de tickets** automático
- **Base de conhecimento** inteligente
- **Painel administrativo** completo
- **Analytics de suporte** em tempo real

### DevOps & Qualidade
- **Jest** - Testes unitários
- **Playwright** - Testes E2E
- **ESLint** - Linting
- **Prettier** - Formatação
- **TypeScript** - Verificação de tipos

## 📦 Instalação

### Pré-requisitos
- Node.js 18+ 
- pnpm (recomendado) ou npm
- Conta no Supabase
- Chaves de API (OpenAI, Stripe, etc.)

### 1. Clone o repositório
```bash
git clone https://github.com/bnilgio493/karla360.git
cd karla360
```

### 2. Instale as dependências
```bash
pnpm install
```

### 3. Configure as variáveis de ambiente
```bash
cp env.example .env.local
```

Edite o arquivo `.env.local` com suas credenciais:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=sua_url_do_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anonima_do_supabase
SUPABASE_SERVICE_ROLE_KEY=sua_chave_de_servico_do_supabase

# Stripe
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# IA
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_AI_API_KEY=...

# WhatsApp
WHATSAPP_ACCESS_TOKEN=seu_token_whatsapp
WHATSAPP_PHONE_NUMBER_ID=seu_id_do_telefone
WHATSAPP_WEBHOOK_VERIFY_TOKEN=seu_token_de_verificacao

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Configure o Supabase
```bash
# Instale o CLI do Supabase
npm install -g supabase

# Inicie o Supabase local
supabase start

# Execute as migrações
supabase db push
```

### 5. Execute o projeto
```bash
pnpm dev
```

Acesse: http://localhost:3000

### 6. Usuários de Teste
O sistema vem com usuários pré-configurados para testes:

| Tipo | Email | Senha | Dashboard |
|------|-------|-------|-----------|
| **BROKER** | `broker@fokus360.com` | `123456` | `/dashboard/broker` |
| **IMOBILIÁRIA** | `imobiliaria@fokus360.com` | `123456` | `/dashboard/imobiliaria` |
| **CORRETOR** | `corretor@fokus360.com` | `123456` | `/dashboard/corretor` |
| **BÁSICO** | `teste@fokus360.com` | `123456` | `/dashboard` |

**Como testar:**
1. Acesse `http://localhost:3000/auth/signin`
2. Use qualquer um dos emails acima com senha `123456`
3. Será redirecionado para o dashboard correspondente

## 🧪 Testes

### Testes Unitários
```bash
pnpm test
```

### Testes E2E
```bash
pnpm test:e2e
```

### Testes com UI
```bash
pnpm test:e2e:ui
```

## 📁 Estrutura do Projeto

```
src/
├── app/                    # App Router (Next.js 14)
│   ├── auth/              # Páginas de autenticação
│   ├── dashboard/         # Dashboard principal
│   │   ├── corretor/      # Dashboard do corretor
│   │   │   ├── crm/       # Sistema CRM
│   │   │   ├── inbox/     # Sistema de mensagens
│   │   │   └── ...        # Outras funcionalidades
│   │   └── ...            # Outros dashboards
│   └── api/               # API Routes
├── components/            # Componentes reutilizáveis
│   ├── ui/               # Componentes base
│   ├── layout/           # Layout components
│   ├── crm/              # Componentes do CRM
│   │   ├── lead-card.tsx
│   │   ├── lead-modal.tsx
│   │   ├── analytics-dashboard.tsx
│   │   ├── notifications-panel.tsx
│   │   ├── reminders-panel.tsx
│   │   ├── export-panel.tsx
│   │   ├── ai-scoring-panel.tsx
│   │   └── whatsapp-integration.tsx
│   ├── messages/         # Componentes de mensagens
│   └── forms/            # Formulários
├── hooks/                # Custom hooks
│   ├── use-leads.ts      # Hook para gestão de leads
│   ├── use-realtime-leads.ts
│   ├── use-crm-analytics.ts
│   ├── use-reminders.ts
│   ├── use-messages.ts
│   └── use-conversation.ts
├── lib/                  # Utilitários e configurações
│   ├── supabase/         # Cliente Supabase
│   ├── stripe/           # Integração Stripe
│   ├── ai/               # Provedores de IA
│   │   └── lead-scoring.ts
│   └── export/           # Utilitários de exportação
│       └── crm-export.ts
├── types/                # Definições TypeScript
└── utils/                # Funções utilitárias
```

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
pnpm dev                  # Inicia servidor de desenvolvimento
pnpm build               # Build para produção
pnpm start               # Inicia servidor de produção

# Qualidade de código
pnpm lint                # Executa ESLint
pnpm lint:fix           # Corrige problemas do ESLint
pnpm format             # Formata código com Prettier
pnpm type-check         # Verifica tipos TypeScript

# Testes
pnpm test               # Testes unitários
pnpm test:watch         # Testes em modo watch
pnpm test:coverage      # Testes com cobertura
pnpm test:e2e           # Testes E2E
pnpm test:all           # Todos os testes

# Banco de dados
pnpm db:generate        # Gera tipos do banco
pnpm db:reset           # Reseta banco de dados
pnpm db:push            # Aplica migrações

# Utilitários
pnpm clean              # Limpa arquivos de build
pnpm analyze            # Analisa bundle
```

## 🚀 Deploy

### Vercel (Recomendado)
1. Conecte seu repositório ao Vercel
2. Configure as variáveis de ambiente
3. Deploy automático a cada push

### Outras plataformas
- **Netlify**: Compatível com Next.js
- **Railway**: Deploy full-stack
- **DigitalOcean**: App Platform

## 📚 Documentação

- [Configuração Rápida](./CONFIGURACAO_RAPIDA.md)
- [Setup do Supabase](./SUPABASE_SETUP.md)
- [Setup do Stripe](./STRIPE_SETUP.md)
- [Setup do WhatsApp](./WHATSAPP_SETUP.md)
- [APIs de IA](./AI_APIS_SETUP.md)
- [Funcionalidades](./FEATURES.md)
- [Funcionalidades Avançadas](./ADVANCED_FEATURES.md)
- [Sistema de Suporte IA](./SUPPORT_SYSTEM.md)

## 🎯 Sistema de Suporte IA

### Para Usuários
- **Chatbot disponível 24/7** em todas as páginas
- **Suporte específico** para sua versão (Corretor/Imobiliária/Broker)
- **Respostas inteligentes** baseadas na base de conhecimento
- **Escalação automática** para suporte humano quando necessário

### Para Administradores
- **Painel de controle** em `/admin/support`
- **Configuração do chatbot** em `/admin/support/chatbot-config`
- **Gerenciamento de tickets** em `/admin/support`
- **Base de conhecimento** em `/admin/support/knowledge-base`

### Configuração Rápida
1. Execute a migração: `supabase/migrations/025_create_support_system.sql`
2. Configure a API key da LLM em `/admin/support/chatbot-config`
3. Adicione artigos na base de conhecimento
4. O chatbot estará disponível automaticamente

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para detalhes.

## 🆘 Suporte

- **Issues**: [GitHub Issues](https://github.com/bniglio493/karla360/issues)
- **Email**: suporte@karla360.com

## 🎯 Roadmap

### Próximas Funcionalidades
- [ ] App mobile (React Native)
- [ ] Integração com mais CRMs
- [ ] IA para análise de documentos
- [ ] Sistema de templates
- [ ] API pública
- [ ] Marketplace de integrações

### 7. Páginas CRM
Para acessar o CRM:

| Página | URL | Descrição |
|--------|-----|-----------|
| **CRM Simples** | `/crm-simple` | ✅ Funcional - Interface básica sem login |
| **CRM Dashboard** | `/dashboard/corretor/crm` | ✅ Funcional - CRM completo com login |

**Recomendado:** Use `/crm-simple` para demonstrações rápidas.

## 🏆 Versões

### v1.3.0-crm-enhanced (Atual) - ✅ ESTÁVEL
- ✅ Pipeline IA reordenado (Novos Leads IA primeiro)
- ✅ Regras de drag and drop inteligentes
- ✅ Máscara de moeda automática (5 moedas)
- ✅ Tags coloridas IA vs Manual
- ✅ Indicadores de tempo e follow-up
- ✅ Leads de exemplo para teste
- ✅ Interface profissional e intuitiva

### v1.2.0-drag-drop-fixed - ✅ ESTÁVEL
- ✅ Drag and Drop CRM 100% funcional
- ✅ Mapeamento correto de status frontend ↔ backend
- ✅ Notificações toast automáticas
- ✅ Sistema de leads completo e estável
- ✅ Performance otimizada
- ✅ Pronto para produção

### v1.1.0-crm-stable - ✅ ESTÁVEL
- ✅ Sistema CRM 100% funcional e testado
- ✅ Pipeline Kanban visual com drag & drop
- ✅ Gestão completa de leads com 22 campos detalhados
- ✅ Sistema de notificações toast (sucesso/erro automático)
- ✅ Verificação inteligente de contatos duplicados
- ✅ Layout fixo e responsivo (sem scroll horizontal)
- ✅ Múltiplas páginas de teste funcionais
- ✅ Sem erros de WebSocket ou consultas
- ✅ Performance otimizada
- ✅ Pronto para produção

### v1.0.0-crm-complete
- ✅ Sistema CRM completo com pipeline Kanban
- ✅ Gestão de leads com CRUD completo
- ✅ Analytics e relatórios avançados
- ✅ Notificações em tempo real
- ✅ Sistema de lembretes e follow-ups
- ✅ Exportação de dados (CSV, Excel, PDF)
- ✅ Scoring automático com IA
- ✅ Integração WhatsApp
- ✅ Sistema de mensagens completo
- ✅ Layout fixo e responsivo
- ✅ Performance otimizada

---

**Desenvolvido com ❤️ para revolucionar o mercado imobiliário brasileiro**
