# 🔔 Configurar Webhooks do Stripe

**Data:** 23/10/2025  
**Objetivo:** Configurar webhooks para sincronização automática com o Stripe

---

## 📋 O QUE SÃO WEBHOOKS?

Webhooks são notificações que o Stripe envia para seu servidor quando eventos acontecem:
- Cliente cria assinatura → Stripe avisa você
- Pagamento é processado → Stripe avisa você
- Assinatura é cancelada → Stripe avisa você

**Resultado:** Seu banco de dados fica sempre sincronizado automaticamente! 🎉

---

## 🎯 PASSO A PASSO (5 MINUTOS)

### **PASSO 1: Acessar Webhooks no Stripe**

1. Abra o [Stripe Dashboard](https://dashboard.stripe.com)
2. Vá em **Developers** (canto superior direito)
3. Clique em **Webhooks**
4. Clique em **"+ Add endpoint"**

---

### **PASSO 2: Configurar Endpoint**

**Endpoint URL:**
```
# Modo Teste (desenvolvimento local):
http://localhost:3000/api/webhooks/stripe

# Modo Produção (quando fazer deploy):
https://seu-dominio.com/api/webhooks/stripe
```

**Selecionar eventos:**
Marque estes 6 eventos:

```
✅ customer.subscription.created
✅ customer.subscription.updated
✅ customer.subscription.deleted
✅ invoice.payment_succeeded
✅ invoice.payment_failed
✅ invoice.upcoming
```

**Version:** Latest API version

---

### **PASSO 3: Copiar Signing Secret**

Após criar o endpoint, você verá:
```
Signing secret: whsec_...
```

**COPIE ESTE VALOR!** ⚠️ Só aparece 1 vez!

---

### **PASSO 4: Adicionar no .env.local**

Abra o arquivo `.env.local` e adicione:

```bash
# Stripe Webhook Secret
STRIPE_WEBHOOK_SECRET=whsec_...cole_aqui...
```

**Exemplo:**
```bash
STRIPE_WEBHOOK_SECRET=whsec_abc123xyz789...
```

---

### **PASSO 5: Testar Webhooks (Opcional)**

#### **Opção A: Usar Stripe CLI (Recomendado)**

```bash
# 1. Instalar Stripe CLI
brew install stripe/stripe-cli/stripe

# 2. Login no Stripe
stripe login

# 3. Escutar webhooks localmente
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# 4. Testar um evento
stripe trigger customer.subscription.created
```

#### **Opção B: Testar no Dashboard**

1. No Stripe Dashboard → Webhooks
2. Clique no endpoint que você criou
3. Clique em **"Send test webhook"**
4. Escolha um evento (ex: `customer.subscription.created`)
5. Clique em **"Send test webhook"**

---

## ✅ COMO SABER SE ESTÁ FUNCIONANDO?

### **1. Ver logs no terminal:**
```bash
npm run dev
```

Você verá mensagens como:
```
[Webhook] Evento recebido: customer.subscription.created (evt_...)
[Webhook] Subscription criada: sub_...
[Webhook] Subscription salva no Supabase: sub_...
[Webhook] Evento processado com sucesso: customer.subscription.created (45ms)
```

### **2. Verificar no Stripe Dashboard:**
1. Vá em **Developers → Webhooks**
2. Clique no seu endpoint
3. Veja a aba **"Attempts"**
4. Status 200 = ✅ Sucesso
5. Status 500 = ❌ Erro

### **3. Verificar no Supabase:**
1. Abra o Supabase Studio
2. Vá na tabela `webhook_logs`
3. Veja os eventos processados

---

## 🔧 TROUBLESHOOTING

### **Erro: "Webhook signature verification failed"**

**Causa:** `STRIPE_WEBHOOK_SECRET` incorreto ou não configurado

**Solução:**
1. Verifique o `.env.local`
2. Copie novamente o secret do Stripe
3. Reinicie o servidor (`npm run dev`)

---

### **Erro: "Request timeout"**

**Causa:** Seu servidor não respondeu em 30 segundos

**Solução:**
- Otimize os handlers
- Processe em background se necessário

---

### **Webhook não está chegando**

**Causa:** URL incorreta ou servidor parado

**Solução:**
1. Verifique se o servidor está rodando (`npm run dev`)
2. Verifique a URL no Stripe Dashboard
3. Para localhost, use Stripe CLI

---

## 🚨 IMPORTANTE PARA PRODUÇÃO

### **1. HTTPS é obrigatório**
❌ `http://seu-dominio.com` → Não funciona  
✅ `https://seu-dominio.com` → Funciona

### **2. Criar webhook separado para produção**
- Test mode → `whsec_test_...`
- Production mode → `whsec_live_...`

### **3. Nunca compartilhe o webhook secret**
⚠️ Mantenha o `whsec_...` secreto!

---

## 📊 EVENTOS PROCESSADOS

| Evento | O que faz |
|--------|-----------|
| `customer.subscription.created` | Cria subscription no Supabase |
| `customer.subscription.updated` | Atualiza status/plano |
| `customer.subscription.deleted` | Marca como cancelada |
| `invoice.payment_succeeded` | Salva invoice paga |
| `invoice.payment_failed` | Marca subscription como `past_due` |
| `invoice.upcoming` | Notifica pagamento próximo (7 dias) |

---

## ✅ CHECKLIST FINAL

- [ ] Webhook endpoint criado no Stripe
- [ ] 6 eventos selecionados
- [ ] Signing secret copiado
- [ ] `STRIPE_WEBHOOK_SECRET` adicionado no `.env.local`
- [ ] Servidor reiniciado
- [ ] Teste realizado (CLI ou Dashboard)
- [ ] Logs aparecem no terminal
- [ ] Dados sincronizam no Supabase

---

## 🎯 PRONTO!

Agora o Stripe vai notificar seu sistema automaticamente quando:
- ✅ Cliente assina um plano
- ✅ Pagamento é processado
- ✅ Subscription é cancelada
- ✅ Pagamento falha

**Tudo sincronizado em tempo real! 🚀**

