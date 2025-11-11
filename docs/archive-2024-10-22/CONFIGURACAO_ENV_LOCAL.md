# ⚙️ Configuração do .env.local para Desenvolvimento Local

## 📝 Copie este conteúdo para o seu `.env.local`

Abra o arquivo `.env.local` e certifique-se de que ele contém estas variáveis:

```bash
# ============================================
# SUPABASE LOCAL - Use estas credenciais
# ============================================
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH
SUPABASE_SERVICE_ROLE_KEY=sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz

# ============================================
# AI PROVIDERS - Configure suas chaves
# ============================================
# OpenAI (obrigatório): https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-proj-SUA-CHAVE-AQUI

# Anthropic (opcional): https://console.anthropic.com/
ANTHROPIC_API_KEY=sk-ant-SUA-CHAVE-AQUI

# Google AI (opcional): https://makersuite.google.com/app/apikey
GOOGLE_AI_API_KEY=SUA-CHAVE-AQUI

# ============================================
# APP CONFIGURATION
# ============================================
NEXT_PUBLIC_APP_URL=http://localhost:3001
NEXTAUTH_SECRET=dev-secret-change-in-production-12345
NEXTAUTH_URL=http://localhost:3001

# ============================================
# FEATURE FLAGS
# ============================================
ENABLE_WHATSAPP_WEB=true
ENABLE_GAMIFICATION=true
ENABLE_AI_COACH=true
ENABLE_CONVERSIONS=true

# ============================================
# STRIPE (opcional para desenvolvimento inicial)
# ============================================
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# ============================================
# WHATSAPP (opcional para desenvolvimento inicial)
# ============================================
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_WEBHOOK_VERIFY_TOKEN=my-verify-token-123
```

## 🔑 Como obter as API Keys

### OpenAI (Obrigatório para IA)
1. Acesse: https://platform.openai.com/api-keys
2. Clique em "Create new secret key"
3. Copie a chave que começa com `sk-proj-...`
4. Cole no `.env.local`

### Anthropic (Opcional - fallback)
1. Acesse: https://console.anthropic.com/
2. Vá em "API Keys"
3. Crie uma nova chave
4. Cole no `.env.local`

### Google AI (Opcional - fallback)
1. Acesse: https://makersuite.google.com/app/apikey
2. Crie uma API key
3. Cole no `.env.local`

## ✅ Checklist de Configuração

- [ ] Copiei as credenciais do Supabase local
- [ ] Configurei pelo menos a OPENAI_API_KEY
- [ ] Salvei o arquivo `.env.local`
- [ ] Reiniciei o servidor Next.js (se estava rodando)

## 🚀 Depois de configurar

Execute:
```bash
npm run dev
```

O servidor estará disponível em: http://localhost:3001

