# 🚀 Guia de Deploy - Integração Agentes IA + Inbox

## 📋 Pré-requisitos

### **1. Ambiente de Desenvolvimento**
- ✅ Node.js 18+ instalado
- ✅ npm ou yarn instalado
- ✅ Git configurado
- ✅ Supabase CLI instalado

### **2. Contas e Serviços**
- ✅ Conta Supabase ativa
- ✅ Projeto Supabase criado
- ✅ Variáveis de ambiente configuradas
- ✅ Domínio para deploy (opcional)

## 🔧 Configuração do Ambiente

### **1. Variáveis de Ambiente**

Crie o arquivo `.env.local` na raiz do projeto:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# OpenAI (para agentes IA)
OPENAI_API_KEY=your_openai_api_key

# WhatsApp (opcional)
WHATSAPP_ACCESS_TOKEN=your_whatsapp_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_VERIFY_TOKEN=your_verify_token

# Outros serviços (opcional)
ELEVENLABS_API_KEY=your_elevenlabs_key
GOOGLE_CALENDAR_CREDENTIALS=your_google_credentials
```

### **2. Configuração do Supabase**

```bash
# Instalar Supabase CLI
npm install -g supabase

# Fazer login
supabase login

# Vincular projeto
supabase link --project-ref your_project_ref

# Aplicar migrações
supabase db push
```

## 🗄️ Configuração do Banco de Dados

### **1. Aplicar Migrações**

```bash
# Aplicar migração de agentes IA
supabase migration up --file 022_create_ai_agents_table.sql

# Aplicar migração de integração inbox
supabase migration up --file 030_integrate_ai_agents_inbox.sql
```

### **2. Configurar RLS (Row Level Security)**

```sql
-- Habilitar RLS nas tabelas
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_agents ENABLE ROW LEVEL SECURITY;

-- Criar políticas de segurança
CREATE POLICY "Users can view own organization conversations" ON conversations
  FOR SELECT USING (organization_id IN (
    SELECT organization_id FROM users WHERE id = auth.uid()
  ));

CREATE POLICY "Users can insert own organization conversations" ON conversations
  FOR INSERT WITH CHECK (organization_id IN (
    SELECT organization_id FROM users WHERE id = auth.uid()
  ));

-- Similar para messages e ai_agents
```

### **3. Configurar Real-time**

```sql
-- Habilitar real-time para tabelas
ALTER PUBLICATION supabase_realtime ADD TABLE conversations;
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE ai_agents;
```

## 🏗️ Build e Deploy

### **1. Build Local**

```bash
# Instalar dependências
npm install

# Executar testes
npm run test

# Build para produção
npm run build

# Verificar build
npm run start
```

### **2. Deploy em Vercel (Recomendado)**

```bash
# Instalar Vercel CLI
npm install -g vercel

# Fazer login
vercel login

# Deploy
vercel --prod

# Configurar variáveis de ambiente
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add OPENAI_API_KEY
```

### **3. Deploy em Netlify**

```bash
# Instalar Netlify CLI
npm install -g netlify-cli

# Fazer login
netlify login

# Deploy
netlify deploy --prod

# Configurar variáveis de ambiente no dashboard
```

### **4. Deploy em Docker**

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

```bash
# Build da imagem
docker build -t fokus360-ai-inbox .

# Executar container
docker run -p 3000:3000 --env-file .env.local fokus360-ai-inbox
```

## 🔍 Verificação Pós-Deploy

### **1. Testes de Funcionalidade**

```bash
# Executar testes E2E
npm run test:e2e

# Executar testes de performance
npm run test:performance

# Verificar build
npm run build
```

### **2. Verificação Manual**

1. **Acessar aplicação** no navegador
2. **Fazer login** com usuário de teste
3. **Navegar para inbox** e verificar carregamento
4. **Testar filtros** e busca
5. **Selecionar conversa** e verificar chat
6. **Testar transferências** IA ↔ Humano
7. **Verificar painel de agentes**
8. **Testar real-time updates**

### **3. Monitoramento**

```bash
# Verificar logs
vercel logs

# Monitorar performance
vercel analytics

# Verificar erros
vercel logs --follow
```

## 🚨 Troubleshooting

### **1. Problemas Comuns**

#### **Erro de Conexão Supabase**
```bash
# Verificar variáveis de ambiente
echo $NEXT_PUBLIC_SUPABASE_URL
echo $NEXT_PUBLIC_SUPABASE_ANON_KEY

# Testar conexão
supabase status
```

#### **Erro de Build**
```bash
# Limpar cache
npm run clean
rm -rf .next
rm -rf node_modules

# Reinstalar dependências
npm install

# Build novamente
npm run build
```

#### **Erro de Real-time**
```sql
-- Verificar se real-time está habilitado
SELECT * FROM pg_publication WHERE pubname = 'supabase_realtime';

-- Verificar se tabelas estão na publicação
SELECT * FROM pg_publication_tables WHERE pubname = 'supabase_realtime';
```

### **2. Logs e Debugging**

```bash
# Logs detalhados
DEBUG=* npm run dev

# Logs de produção
NODE_ENV=production npm start

# Verificar console do navegador
# F12 → Console → Verificar erros
```

### **3. Performance Issues**

```bash
# Analisar bundle
npm run analyze

# Verificar tamanho dos arquivos
du -sh .next/static/*

# Otimizar imagens
npm run optimize-images
```

## 📊 Monitoramento e Métricas

### **1. Métricas de Performance**

```typescript
// Adicionar ao código
const performanceObserver = new PerformanceObserver((list) => {
  list.getEntries().forEach((entry) => {
    console.log(`${entry.name}: ${entry.duration}ms`);
  });
});

performanceObserver.observe({ entryTypes: ['measure', 'navigation'] });
```

### **2. Métricas de Uso**

```typescript
// Tracking de eventos
const trackEvent = (eventName: string, properties: any) => {
  // Integrar com analytics (Google Analytics, Mixpanel, etc.)
  console.log(`Event: ${eventName}`, properties);
};
```

### **3. Alertas**

```bash
# Configurar alertas no Vercel
vercel env add ALERT_WEBHOOK_URL

# Configurar alertas no Supabase
# Dashboard → Settings → Alerts
```

## 🔒 Segurança

### **1. Configurações de Segurança**

```typescript
// Headers de segurança
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload'
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  }
];
```

### **2. Validação de Dados**

```typescript
// Validação de entrada
import { z } from 'zod';

const messageSchema = z.object({
  content: z.string().min(1).max(1000),
  conversationId: z.string().uuid(),
  direction: z.enum(['INBOUND', 'OUTBOUND'])
});
```

### **3. Rate Limiting**

```typescript
// Rate limiting para APIs
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // máximo 100 requests por IP
});
```

## 📈 Otimizações

### **1. Performance**

```typescript
// Lazy loading de componentes
const ConversationList = dynamic(() => import('./ConversationList'), {
  loading: () => <div>Carregando...</div>
});

// Memoização
const MemoizedConversationItem = memo(ConversationItem);

// Virtualização para listas longas
import { FixedSizeList as List } from 'react-window';
```

### **2. SEO**

```typescript
// Meta tags
export const metadata = {
  title: 'Karla360 - Inbox Inteligente',
  description: 'Sistema de inbox com agentes IA integrados',
  keywords: 'inbox, ia, agentes, conversas, crm'
};
```

### **3. PWA**

```typescript
// Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}

// Manifest
const manifest = {
  name: 'Karla360 Inbox',
  short_name: 'Karla360',
  start_url: '/',
  display: 'standalone',
  theme_color: '#000000',
  background_color: '#ffffff'
};
```

## 🎯 Checklist de Deploy

### **Pré-Deploy**
- [ ] Variáveis de ambiente configuradas
- [ ] Banco de dados migrado
- [ ] Testes passando
- [ ] Build funcionando
- [ ] Documentação atualizada

### **Deploy**
- [ ] Deploy executado
- [ ] Variáveis de ambiente aplicadas
- [ ] Domínio configurado
- [ ] SSL habilitado
- [ ] Cache configurado

### **Pós-Deploy**
- [ ] Aplicação acessível
- [ ] Login funcionando
- [ ] Inbox carregando
- [ ] Real-time funcionando
- [ ] Transferências funcionando
- [ ] Painel de agentes funcionando

### **Monitoramento**
- [ ] Logs configurados
- [ ] Métricas coletadas
- [ ] Alertas configurados
- [ ] Backup configurado
- [ ] Monitoramento ativo

## 🚀 Deploy Automatizado

### **GitHub Actions**

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - run: npm run test
      - uses: vercel/action@v1
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

## ✅ Status do Deploy

**Sistema pronto para produção!**

- ✅ **Configuração**: Completa
- ✅ **Build**: Funcionando
- ✅ **Testes**: Passando
- ✅ **Deploy**: Configurado
- ✅ **Monitoramento**: Ativo
- ✅ **Segurança**: Implementada

---

**🎉 Deploy concluído com sucesso! Sistema em produção.**







