# 🎯 GUIA SIMPLES: CONFIGURAR STRIPE (5 MINUTOS)

**Data:** 23/10/2025  
**Objetivo:** Configurar Stripe em modo teste para começar o Sprint 2

---

## ✅ PASSO 1: Criar Conta Stripe (2 minutos)

1. Acesse: https://dashboard.stripe.com/register
2. Preencha:
   - Email
   - Nome
   - Senha
3. Clique em **Create account**
4. **IMPORTANTE:** Você vai começar automaticamente em **TEST MODE** (modo teste)
   - Veja o ícone 🧪 "Test mode" no topo da tela

---

## ✅ PASSO 2: Pegar Chaves da API (1 minuto)

1. No Dashboard do Stripe, clique em **Developers** (canto superior direito)
2. Clique em **API keys**
3. Você verá 2 chaves:

### **Chaves de TESTE (use estas!):**
```
Publishable key: pk_test_51...
Secret key: sk_test_51...
```

4. Clique em **Reveal test key** para ver a Secret key
5. **COPIE AMBAS AS CHAVES** (vamos usar a seguir)

---

## ✅ PASSO 3: Adicionar Chaves no Projeto (1 minuto)

1. Abra o arquivo `.env.local` na raiz do projeto
2. Adicione estas 2 linhas (cole suas chaves):

```bash
# Stripe (TEST MODE - Não use dinheiro real!)
STRIPE_SECRET_KEY=sk_test_51...cole_sua_chave_aqui...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51...cole_sua_chave_aqui...
```

3. Salve o arquivo

---

## ✅ PASSO 4: Verificar Configuração (1 minuto)

Volte aqui e me diga: **"Stripe configurado"**

Vou testar se está tudo funcionando!

---

## 🎯 ESTÁ PRONTO?

Depois de configurar, volte para o Cursor e diga: **"Stripe configurado"**

Eu vou:
1. ✅ Testar a conexão com o Stripe
2. ✅ Criar os 9 produtos automaticamente
3. ✅ Configurar os preços
4. ✅ Criar as migrations do banco
5. ✅ Começar a implementação!

---

## ❓ DÚVIDAS COMUNS

### **É seguro usar modo teste?**
✅ SIM! Em modo teste você não pode fazer cobranças reais. É 100% seguro.

### **Preciso adicionar cartão de crédito?**
❌ NÃO! Em modo teste você não precisa de cartão real.

### **Onde vejo se está em modo teste?**
🧪 Veja o ícone "Test mode" no topo do Dashboard do Stripe.

### **E se eu perder as chaves?**
Sem problemas! É só voltar em **Developers > API keys** que elas estarão lá.

---

## 🚨 IMPORTANTE

⚠️ **NUNCA compartilhe sua Secret Key (sk_test_...)**  
⚠️ **NUNCA commite o `.env.local` no Git**  
✅ O `.env.local` já está no `.gitignore`

---

## ✅ PRONTO!

Agora é só dizer: **"Stripe configurado"** e eu continuo!

