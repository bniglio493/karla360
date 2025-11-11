# 🚀 Guia Completo: Iniciar Desenvolvimento

## 📊 STATUS ATUAL DO SISTEMA

### ✅ Já está rodando:
- **Supabase Local** na porta 54321 ✅
- **Supabase Studio** em http://127.0.0.1:54323 ✅
- **Dependências instaladas** ✅

### ❌ Precisa iniciar:
- **Next.js** (servidor de desenvolvimento)

---

## 🎯 PASSO A PASSO RÁPIDO

### **PASSO 1: Verificar/Configurar .env.local** (2 min)

Abra o arquivo `.env.local` e verifique se contém pelo menos:

```bash
# Supabase Local
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH
SUPABASE_SERVICE_ROLE_KEY=sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz

# OpenAI (obrigatório para IA)
OPENAI_API_KEY=sk-proj-SUA-CHAVE-AQUI

# App
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

📋 **Veja detalhes completos em:** `CONFIGURACAO_ENV_LOCAL.md`

---

### **PASSO 2: Iniciar Next.js** (1 min)

```bash
cd /Users/brunoniglio/fokus360
npm run dev
```

Aguarde até ver:
```
✓ Ready in 3.5s
○ Local:   http://localhost:3001
```

---

### **PASSO 3: Acessar o Sistema** (30 seg)

Abra no navegador:
- **App Principal:** http://localhost:3001
- **Supabase Studio:** http://127.0.0.1:54323
- **API:** http://127.0.0.1:54321

---

## 🛠️ COMANDOS ÚTEIS

### Gerenciar Supabase Local

```bash
# Ver status
npx supabase status

# Parar
npx supabase stop

# Reiniciar (limpa dados)
npx supabase db reset

# Ver logs
npx supabase logs
```

### Gerenciar Next.js

```bash
# Iniciar desenvolvimento
npm run dev

# Build para produção
npm run build

# Limpar cache
rm -rf .next

# Verificar erros de tipo
npm run type-check
```

### Gerenciar WhatsApp (quando configurado)

```bash
# Iniciar bot WhatsApp
npm run whatsapp:start

# Limpar sessão
npm run whatsapp:clean

# Reiniciar (limpa + inicia)
npm run whatsapp:reset
```

---

## 🎯 FLUXO DE TRABALHO DIÁRIO

### Iniciar Dia de Desenvolvimento

```bash
# 1. Verificar se Supabase está rodando
npx supabase status

# 2. Se não estiver, iniciar
npx supabase start

# 3. Iniciar Next.js
npm run dev
```

### Finalizar Dia de Desenvolvimento

```bash
# 1. Parar Next.js (Ctrl+C no terminal)

# 2. (Opcional) Parar Supabase para liberar recursos
npx supabase stop
```

---

## ✅ VERIFICAR SE ESTÁ TUDO OK

### Teste 1: Supabase Local
```bash
curl http://127.0.0.1:54321
```
✅ Deve retornar: `{"msg":"ok"}`

### Teste 2: Next.js
```bash
curl http://localhost:3001
```
✅ Deve retornar HTML da aplicação

### Teste 3: API Health
```bash
curl http://localhost:3001/api/health
```
✅ Deve retornar: `{"status":"ok"}`

---

## 🧪 EXECUTAR DIAGNÓSTICO COMPLETO

```bash
node diagnostico-completo.js
```

**Resultado esperado:**
- Taxa de sucesso: 80%+
- Sistema funcional ✅

---

## 🚨 PROBLEMAS COMUNS

### Problema: "Port 3001 already in use"

```bash
# Encontrar e matar processo na porta
lsof -ti:3001 | xargs kill -9

# Tentar novamente
npm run dev
```

### Problema: "Supabase not running"

```bash
# Iniciar Supabase
npx supabase start

# Se der erro, reiniciar completamente
npx supabase stop
npx supabase start
```

### Problema: Erro de conexão com banco

```bash
# Verificar se o container Docker está rodando
docker ps | grep supabase

# Se não estiver, iniciar Supabase
npx supabase start
```

### Problema: "OPENAI_API_KEY not configured"

1. Abra `.env.local`
2. Adicione: `OPENAI_API_KEY=sk-proj-SUA-CHAVE`
3. Reinicie o servidor Next.js (Ctrl+C e `npm run dev`)

---

## 📚 DOCUMENTAÇÃO RELACIONADA

### Configuração
- `CONFIGURACAO_ENV_LOCAL.md` - Variáveis de ambiente
- `QUICK_SETUP.md` - Setup rápido do projeto
- `env.example` - Exemplo de todas as variáveis

### Desenvolvimento
- `LEIA_PRIMEIRO.md` - Visão geral do sistema
- `INSTRUCOES_RECUPERACAO.md` - Recuperar sistema
- `diagnostico-completo.js` - Script de diagnóstico

### Features
- `COMO_TESTAR_IA.md` - Testar sistema de IA
- `COMO_USAR_CONFIGURACOES_AGENTE.md` - Configurar agentes
- `GUIA_CONECTAR_WHATSAPP_IA.md` - Integrar WhatsApp

---

## 🎯 PRÓXIMOS PASSOS

Depois que tudo estiver rodando:

1. ✅ **Criar organização** - Acesse `/dashboard` e crie sua organização
2. ✅ **Configurar agente IA** - Vá em `/admin/agentes` e crie um agente
3. ✅ **Testar sistema** - Execute `node diagnostico-completo.js`
4. ✅ **Explorar features** - Veja `FEATURES.md` para lista completa

---

## 🎨 URLs Importantes

| Serviço | URL | Descrição |
|---------|-----|-----------|
| **App Principal** | http://localhost:3001 | Interface principal |
| **Dashboard** | http://localhost:3001/dashboard | Dashboard principal |
| **Admin Agentes** | http://localhost:3001/admin/agentes | Configurar IA |
| **Supabase Studio** | http://127.0.0.1:54323 | Gerenciar banco |
| **API** | http://127.0.0.1:54321 | API do Supabase |
| **Mailpit** | http://127.0.0.1:54324 | Testar emails |

---

## ✅ CHECKLIST DE INICIALIZAÇÃO

```
□ Supabase local está rodando (npx supabase status)
□ .env.local configurado com as credenciais corretas
□ OPENAI_API_KEY configurada (pelo menos)
□ Next.js iniciado (npm run dev)
□ App acessível em http://localhost:3001
□ Supabase Studio acessível em http://127.0.0.1:54323
□ Diagnóstico executado (node diagnostico-completo.js)
```

**Quando todos os checkboxes estiverem marcados, você está pronto para desenvolver! 🎉**

---

📅 **Atualizado em:** 22/10/2025  
🚀 **Status:** Pronto para desenvolvimento

