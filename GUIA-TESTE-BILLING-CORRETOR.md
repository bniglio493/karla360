# 🧪 GUIA DE TESTE - BILLING CORRETOR

**Data:** 23/10/2025  
**Versão:** v1.0  
**Tempo estimado:** 15 minutos

---

## 📋 PRÉ-REQUISITOS

### 1. Supabase Local ✅
```bash
# Verificar se está rodando
npx supabase status

# Se não estiver, iniciar
npx supabase start
```

### 2. Aplicar Migrations do Stripe ⚠️ **IMPORTANTE**

**Abrir Supabase Studio:**
```
http://127.0.0.1:54323
```

**Ir em:** SQL Editor > New Query

**Copiar e Colar todo o conteúdo de:**
```
aplicar-migrations-stripe.sql
```

**Executar (CMD+Enter ou botão RUN)**

**Resultado esperado:**
```
✅ Migrations do Stripe aplicadas com sucesso!
```

### 3. Variáveis de Ambiente ✅

Verificar no `.env.local`:
```bash
# Stripe Test Keys
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### 4. Iniciar Servidor
```bash
npm run dev
```

---

## 🎯 TESTE 1: ACESSAR PÁGINA DE BILLING

### Passo 1: Login
```
http://localhost:3000/auth/signin
```

**Credenciais de teste:**
- Email: `teste@teste.com`
- Password: `123456`

### Passo 2: Acessar Billing
```
http://localhost:3000/dashboard/corretor/billing
```

### ✅ Verificar:
- [ ] Página carrega sem erros
- [ ] 4 tabs aparecem (Visão Geral, Uso, Planos, Faturas)
- [ ] Loading desaparece após 1-2 segundos

---

## 🎯 TESTE 2: VISUALIZAR PLANOS

### Passo 1: Clicar na tab "Planos"

### ✅ Verificar:
- [ ] 3 cards de planos aparecem
- [ ] Plano "Pro" tem badge "Mais Popular" ⭐
- [ ] Preços corretos:
  - Básico: € 97/mês
  - Pro: € 197/mês
  - Premium: € 397/mês
- [ ] Features listadas em cada plano
- [ ] Botão "Escolher Plano" em cada card

### Passo 2: Inspecionar visual
- [ ] Cards bem alinhados
- [ ] Ícones checkmark verdes nas features
- [ ] Design limpo e profissional

---

## 🎯 TESTE 3: PROCESSO DE CHECKOUT

### Passo 1: Escolher um plano
- Clicar em "Escolher Plano" (qualquer plano)

### ✅ Verificar:
- [ ] Botão muda para "Processando..."
- [ ] Spinner aparece no botão
- [ ] Redireciona para Stripe Checkout

### Passo 2: Na página do Stripe
- [ ] URL é `checkout.stripe.com`
- [ ] Valor correto do plano selecionado
- [ ] Logo/nome da empresa aparece
- [ ] Formulário de cartão de crédito

### Passo 3: Testar com cartão de teste
**Número:** `4242 4242 4242 4242`  
**Data:** Qualquer data futura (ex: 12/25)  
**CVC:** Qualquer 3 dígitos (ex: 123)  
**Nome:** Seu nome

### ✅ Verificar:
- [ ] Formulário aceita os dados
- [ ] Botão "Subscribe" habilitado

### Passo 4: Completar pagamento

### ✅ Verificar:
- [ ] Redireciona de volta para `/dashboard/corretor/billing?success=true`
- [ ] Toast de sucesso aparece: "Assinatura criada com sucesso!"
- [ ] Tab muda automaticamente para "Visão Geral"

---

## 🎯 TESTE 4: VISUALIZAR ASSINATURA ATIVA

### Passo 1: Tab "Visão Geral"

### ✅ Verificar:
- [ ] Card "Plano Atual" mostra:
  - Nome do plano escolhido
  - Badge verde "active"
  - Próxima cobrança (data)
  - Preço mensal
- [ ] Features principais aparecem (4 primeiras)
- [ ] Stats cards mostram valores:
  - Investimento Total
  - Leads
  - Mensagens
  - Tokens IA

### Passo 2: Tab "Planos"

### ✅ Verificar:
- [ ] Plano atual tem badge "Plano Atual"
- [ ] Botão mostra "Plano Atual" (desabilitado)
- [ ] Outros planos mostram "Escolher Plano"

---

## 🎯 TESTE 5: VISUALIZAR FATURAS

### Passo 1: Tab "Faturas"

### ✅ Verificar:
- [ ] Pelo menos 1 fatura aparece
- [ ] Fatura mostra:
  - Número da fatura (ou ID)
  - Data de criação
  - Valor (€ XX.XX)
  - Status: "paid" (verde)
- [ ] Botão de download PDF aparece

### Passo 2: Clicar no botão de download
- [ ] Abre PDF da fatura em nova aba
- [ ] PDF está formatado corretamente

---

## 🎯 TESTE 6: TAB DE USO

### Passo 1: Clicar na tab "Uso"

### ✅ Verificar:
- [ ] 4 barras de progresso aparecem:
  - Leads
  - Mensagens
  - Tokens IA
  - Execuções de Automação
- [ ] Cada barra mostra:
  - Número atual
  - Limite
  - Porcentagem
- [ ] Cores corretas:
  - Verde: < 75%
  - Amarelo: 75-90%
  - Vermelho: > 90%
- [ ] Card de "Status do Uso" aparece

---

## 🎯 TESTE 7: CANCELAR ASSINATURA (OPCIONAL)

### Passo 1: Na tab "Visão Geral"
- Procurar botão "Cancelar Assinatura"

### ✅ Verificar:
- [ ] Botão existe e é visível
- [ ] Clicar abre confirmação
- [ ] Confirmação explica que terá acesso até fim do período

### Passo 2: Confirmar cancelamento
- [ ] Status muda para mostra aviso de cancelamento
- [ ] Badge muda
- [ ] Data de fim de acesso aparece

### Passo 3: Reativar
- [ ] Botão "Reativar Assinatura" aparece
- [ ] Clicar reativa com sucesso
- [ ] Status volta para "active"

---

## 🎯 TESTE 8: RESPONSIVIDADE (OPCIONAL)

### Passo 1: Abrir DevTools (F12)
- Selecionar modo mobile

### ✅ Verificar:
- [ ] Cards de planos empilham (1 coluna)
- [ ] Tabs ficam scrolláveis
- [ ] Texto legível
- [ ] Botões acessíveis

---

## ✅ CHECKLIST FINAL

| Item | Status | Observação |
|------|--------|------------|
| Migrations aplicadas | ⬜ | SQL executado no Studio |
| Página carrega | ⬜ | Sem erros no console |
| 3 planos visíveis | ⬜ | Básico, Pro, Premium |
| Checkout funciona | ⬜ | Redireciona para Stripe |
| Pagamento processa | ⬜ | Cartão teste aceito |
| Sucesso callback | ⬜ | Toast + redirect |
| Assinatura aparece | ⬜ | Tab Visão Geral |
| Faturas aparecem | ⬜ | Tab Faturas |
| Download PDF | ⬜ | Fatura baixa |
| Uso exibido | ⬜ | Tab Uso |

---

## 🐛 TROUBLESHOOTING

### Erro: "Não autenticado"
**Solução:** Fazer login novamente

### Erro: "Failed to fetch"
**Solução:** 
1. Verificar se Supabase local está rodando
2. Verificar `.env.local`

### Erro: "stripe_customer_id column not found"
**Solução:** Aplicar migrations no Supabase Studio

### Erro: Checkout não carrega
**Solução:**
1. Verificar `STRIPE_SECRET_KEY` no `.env.local`
2. Verificar console do navegador

### Planos não aparecem
**Solução:**
1. Verificar se migrations foram aplicadas
2. Checar console do navegador (F12)

---

## 📊 RESULTADO ESPERADO

**✅ SUCESSO:** Todos os itens do checklist marcados

**Próximo passo:** Informar ao desenvolvedor que teste foi bem-sucedido

**⚠️ PROBLEMAS:** Anotar erros encontrados e reportar

---

## 📸 SCREENSHOTS ESPERADOS

### 1. Tab Planos
```
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│ Básico      │  │ Pro ⭐      │  │ Premium     │
│ €97/mês     │  │ €197/mês    │  │ €397/mês    │
│ [Escolher]  │  │ [Escolher]  │  │ [Escolher]  │
└─────────────┘  └─────────────┘  └─────────────┘
```

### 2. Tab Visão Geral (com assinatura)
```
┌────────────────────────────────┐
│ Plano Atual: Pro [active]      │
│ Próxima cobrança: 23 Nov 2025  │
│ €197/mês                        │
└────────────────────────────────┘
```

### 3. Tab Faturas
```
┌─────────────────────────────────┐
│ INV-001  23 Out 2025  €197 [📄] │
│ Status: paid                    │
└─────────────────────────────────┘
```

---

**Boa sorte no teste! 🚀**

