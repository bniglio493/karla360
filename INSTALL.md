# 🚀 Guia de Instalação - Karla360

Este guia irá te ajudar a configurar e executar o Karla360 em sua máquina local.

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **npm** ou **yarn** (vem com Node.js)
- **Git** ([Download](https://git-scm.com/))
- **Supabase CLI** ([Instalação](https://supabase.com/docs/guides/cli))

## 🛠️ Instalação

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/fokus360.git
cd fokus360
```

### 2. Instale as dependências

```bash
npm install
# ou
yarn install
```

### 3. Configure as variáveis de ambiente

```bash
cp env.example .env.local
```

Preencha as variáveis no arquivo `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# AI Providers (pelo menos um)
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_AI_API_KEY=...

# WhatsApp Cloud API
WHATSAPP_ACCESS_TOKEN=your_whatsapp_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_WEBHOOK_VERIFY_TOKEN=your_webhook_verify_token

# Meta Graph API
META_APP_ID=your_meta_app_id
META_APP_SECRET=your_meta_app_secret
META_WEBHOOK_VERIFY_TOKEN=your_meta_webhook_verify_token

# Email
RESEND_API_KEY=re_...
# ou
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email
SMTP_PASS=your_password

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
```

## 🗄️ Configuração do Banco de Dados

### Opção 1: Supabase Cloud (Recomendado)

1. Acesse [supabase.com](https://supabase.com) e crie uma conta
2. Crie um novo projeto
3. Copie a URL e as chaves do projeto
4. Cole no arquivo `.env.local`

### Opção 2: Supabase Local

1. Inicie o Supabase localmente:
```bash
supabase start
```

2. Execute as migrações:
```bash
supabase db push
```

3. Execute os dados de seed:
```bash
supabase db reset
```

## 🔑 Configuração de APIs Externas

### Stripe

1. Acesse [stripe.com](https://stripe.com) e crie uma conta
2. Vá para "Developers" > "API Keys"
3. Copie as chaves de teste
4. Configure os webhooks em "Webhooks" > "Add endpoint":
   - URL: `https://seu-dominio.com/api/webhooks/stripe`
   - Eventos: `customer.subscription.*`, `invoice.*`

### OpenAI

1. Acesse [platform.openai.com](https://platform.openai.com)
2. Crie uma API key
3. Adicione créditos à sua conta

### WhatsApp Cloud API

1. Acesse [developers.facebook.com](https://developers.facebook.com)
2. Crie um app do tipo "Business"
3. Adicione o produto "WhatsApp Business API"
4. Configure o webhook:
   - URL: `https://seu-dominio.com/api/webhooks/whatsapp`
   - Verify Token: use o mesmo do `.env.local`

### Meta Graph API

1. No mesmo app do Facebook, adicione o produto "Messenger"
2. Configure o webhook:
   - URL: `https://seu-dominio.com/api/webhooks/meta`
   - Verify Token: use o mesmo do `.env.local`

## 🚀 Executando o Projeto

### Desenvolvimento

```bash
npm run dev
# ou
yarn dev
```

Acesse [http://localhost:3000](http://localhost:3000)

### Produção

```bash
npm run build
npm run start
# ou
yarn build
yarn start
```

## 🧪 Testes

```bash
# Testes unitários
npm run test

# Testes e2e
npm run test:e2e

# Lint
npm run lint

# Type check
npm run type-check
```

## 📊 Monitoramento

### Logs

Os logs são estruturados usando Pino e incluem:
- Request ID para rastreamento
- Níveis de log (debug, info, warn, error)
- Contexto de usuário e organização

### Métricas

O projeto inclui métricas para:
- Performance de APIs
- Uso de IA (tokens, custo, latência)
- Conversões e funil de vendas
- Erros e exceções

## 🔧 Comandos Úteis

```bash
# Gerar tipos do banco
npm run db:generate

# Reset do banco local
npm run db:reset

# Push de migrações
npm run db:push

# Verificar status do Supabase
supabase status

# Logs do Supabase
supabase logs
```

## 🐛 Solução de Problemas

### Erro de Conexão com Supabase

1. Verifique se as variáveis de ambiente estão corretas
2. Confirme se o projeto Supabase está ativo
3. Teste a conexão: `supabase status`

### Erro de Webhook

1. Verifique se a URL do webhook está acessível
2. Confirme se o token de verificação está correto
3. Teste o webhook localmente com ngrok

### Erro de IA

1. Verifique se pelo menos uma API key de IA está configurada
2. Confirme se há créditos na conta
3. Teste a conectividade com a API

## 📚 Documentação Adicional

- [README.md](./README.md) - Visão geral do projeto
- [docs/](./docs/) - Documentação técnica detalhada
- [Supabase Docs](https://supabase.com/docs)
- [Next.js Docs](https://nextjs.org/docs)
- [Stripe Docs](https://stripe.com/docs)

## 🤝 Suporte

Se encontrar problemas:

1. Verifique os logs do console
2. Consulte a documentação
3. Abra uma issue no GitHub
4. Entre em contato: suporte@fokus360.com

---

**Karla360** - Transformando vendas imobiliárias com IA 🏠✨

