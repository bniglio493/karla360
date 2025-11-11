# 🧪 GUIA DE TESTE - FASE 1.4: Billing UI

## 📋 Pré-requisitos

1. ✅ Servidor rodando: `npm run dev` (http://localhost:3000)
2. ✅ Supabase local rodando ou conectado
3. ✅ Usuário autenticado no sistema
4. ✅ Console do navegador aberto (F12)

---

## 🎯 TESTE 1: Upgrade/Downgrade de Plano

### Localização
`/dashboard/corretor/billing` → Aba "Planos"

### Cenário A: Criar Primeira Assinatura (usuário sem plano)

1. **Pré-condição:**
   - Usuário não tem assinatura ativa
   - Verificar em `/dashboard/corretor/settings` → Aba "Cobrança" se mostra "Nenhum plano ativo"

2. **Passos:**
   - Acesse: `http://localhost:3000/dashboard/corretor/billing`
   - Clique na aba "Planos"
   - Escolha qualquer plano (ex: "Pro")
   - Clique em "Escolher Plano"

3. **Resultado Esperado:**
   - ✅ Botão mostra "Processando..."
   - ✅ Toast aparece: "Assinatura criada com sucesso!"
   - ✅ Aba "Visão Geral" mostra o plano selecionado
   - ✅ Badge "Plano Atual" aparece no card do plano escolhido

### Cenário B: Upgrade de Plano (Básico → Pro)

1. **Pré-condição:**
   - Usuário já tem assinatura ativa com plano "Básico"

2. **Passos:**
   - Acesse: `http://localhost:3000/dashboard/corretor/billing`
   - Verifique que o plano "Básico" tem badge "Plano Atual"
   - Clique no plano "Pro" (maior que o atual)
   - Clique em "Escolher Plano"

3. **Resultado Esperado:**
   - ✅ Console mostra: `🔄 [Billing] Upgrade/Downgrade detectado`
   - ✅ Toast aparece: "Upgrade realizado com sucesso!"
   - ✅ Descrição: "Plano alterado para Pro"
   - ✅ Badge "Plano Atual" muda para o plano "Pro"
   - ✅ Preço atualizado na "Visão Geral"

4. **Verificação no Banco:**
   ```sql
   SELECT plan_type, price_id, status, cancel_at_period_end 
   FROM subscriptions 
   WHERE organization_id = '<seu_org_id>'
   ORDER BY updated_at DESC LIMIT 1;
   ```
   - ✅ `plan_type` deve ser `CORRETOR_PRO`
   - ✅ `status` deve ser `active`

### Cenário C: Downgrade de Plano (Premium → Básico)

1. **Pré-condição:**
   - Usuário já tem assinatura ativa com plano "Premium"

2. **Passos:**
   - Acesse: `http://localhost:3000/dashboard/corretor/billing`
   - Verifique que o plano "Premium" tem badge "Plano Atual"
   - Clique no plano "Básico" (menor que o atual)
   - Clique em "Escolher Plano"

3. **Resultado Esperado:**
   - ✅ Console mostra: `🔄 [Billing] Upgrade/Downgrade detectado`
   - ✅ Toast aparece: "Downgrade realizado com sucesso!"
   - ✅ Descrição: "Plano alterado para Básico"
   - ✅ Badge "Plano Atual" muda para o plano "Básico"

---

## 🎯 TESTE 2: Cancelamento de Assinatura

### Localização
`/dashboard/corretor/settings` → Aba "Cobrança"

### Cenário A: Cancelar Assinatura

1. **Pré-condição:**
   - Usuário tem assinatura ativa
   - `cancel_at_period_end = false`

2. **Passos:**
   - Acesse: `http://localhost:3000/dashboard/corretor/settings`
   - Clique na aba "Cobrança"
   - Localize o card "Plano Atual"
   - Clique no botão "Cancelar Assinatura"

3. **Dialog de Confirmação:**
   - ✅ Dialog aparece com mensagem de confirmação
   - ✅ Texto explica que continuará tendo acesso até o fim do período
   - ✅ Botões: "Manter Assinatura" e "Confirmar Cancelamento"

4. **Confirmar Cancelamento:**
   - Clique em "Confirmar Cancelamento"
   - ✅ Botão mostra "Cancelando..."
   - ✅ Toast aparece: "Assinatura cancelada"
   - ✅ Descrição: "Sua assinatura será cancelada no final do período atual..."

5. **Resultado Visual:**
   - ✅ Botão muda para "Cancelamento Agendado" (desabilitado)
   - ✅ Aviso amarelo aparece abaixo do card:
     - "⚠️ Sua assinatura será cancelada no final do período atual..."

6. **Verificação no Banco:**
   ```sql
   SELECT plan_type, status, cancel_at_period_end, canceled_at 
   FROM subscriptions 
   WHERE organization_id = '<seu_org_id>'
   ORDER BY updated_at DESC LIMIT 1;
   ```
   - ✅ `cancel_at_period_end` deve ser `true`
   - ✅ `status` ainda deve ser `active` (continua ativa até o fim do período)

### Cenário B: Tentar Cancelar Já Cancelada

1. **Pré-condição:**
   - Assinatura já está com `cancel_at_period_end = true`

2. **Passos:**
   - Acesse: `http://localhost:3000/dashboard/corretor/settings`
   - Aba "Cobrança"

3. **Resultado Esperado:**
   - ✅ Botão mostra "Cancelamento Agendado" (desabilitado)
   - ✅ Aviso amarelo já está visível
   - ✅ Não é possível clicar no botão novamente

---

## 🎯 TESTE 3: PaymentMethodsManager

### Localização
`/dashboard/corretor/settings` → Aba "Cobrança" → Card "Métodos de Pagamento"

### Cenário A: Visualizar Métodos

1. **Passos:**
   - Acesse: `http://localhost:3000/dashboard/corretor/settings`
   - Aba "Cobrança"
   - Role até "Métodos de Pagamento"

2. **Resultado Esperado:**
   - ✅ Lista de cartões cadastrados aparece
   - ✅ Cada cartão mostra: bandeira, últimos 4 dígitos, data de expiração
   - ✅ Cartão padrão tem badge "Padrão"

### Cenário B: Adicionar Novo Cartão

1. **Passos:**
   - Clique em "Adicionar Método de Pagamento"
   - Preencha o formulário:
     - Número: `4242 4242 4242 4242` (Stripe test)
     - Nome: Seu nome
     - Mês: `12`
     - Ano: `2025`
     - CVC: `123`
   - Clique em "Adicionar Cartão"

2. **Resultado Esperado:**
   - ✅ Toast: "Método de pagamento adicionado com sucesso!"
   - ✅ Novo cartão aparece na lista
   - ✅ Formulário fecha automaticamente

### Cenário C: Remover Cartão

1. **Passos:**
   - Localize um cartão na lista (não o padrão)
   - Clique no botão de lixeira (🗑️)

2. **Resultado Esperado:**
   - ✅ Toast: "Método de pagamento removido com sucesso!"
   - ✅ Cartão desaparece da lista

---

## 🔍 VERIFICAÇÕES NO CONSOLE

### Console do Navegador (F12)

**Durante Upgrade/Downgrade:**
```
🔄 [Billing] Upgrade/Downgrade detectado. Plano atual: CORRETOR_BASIC
🔄 [Billing] Novo plano: CORRETOR_PRO
```

**Durante Cancelamento:**
```
🔍 [Settings] Debug completo: { currentPlan: {...}, ... }
```

**Erros Esperados (NÃO devem aparecer):**
- ❌ `Error fetching subscriptions`
- ❌ `Erro ao atualizar plano`
- ❌ `Erro ao cancelar assinatura`
- ❌ `Subscription não encontrada`

---

## 🗄️ VERIFICAÇÕES NO BANCO DE DADOS

### Tabela: `subscriptions`

#### Após Upgrade/Downgrade:
```sql
SELECT 
  plan_type,
  price_id,
  status,
  cancel_at_period_end,
  updated_at
FROM subscriptions 
WHERE organization_id = '<seu_org_id>'
ORDER BY updated_at DESC LIMIT 1;
```

**Campos Esperados:**
- `plan_type`: Deve corresponder ao plano selecionado (CORRETOR_BASIC, CORRETOR_PRO, CORRETOR_PREMIUM)
- `price_id`: Deve corresponder ao priceId do plano
- `status`: `active`
- `updated_at`: Deve ser recente (último minuto)

#### Após Cancelamento:
```sql
SELECT 
  plan_type,
  status,
  cancel_at_period_end,
  canceled_at,
  updated_at
FROM subscriptions 
WHERE organization_id = '<seu_org_id>'
ORDER BY updated_at DESC LIMIT 1;
```

**Campos Esperados:**
- `cancel_at_period_end`: `true`
- `status`: `active` (ainda ativa até o fim do período)
- `canceled_at`: Pode ser `NULL` ou timestamp futuro

---

## 📊 CHECKLIST DE TESTES

### Upgrade/Downgrade
- [ ] Criar primeira assinatura funciona
- [ ] Upgrade (Básico → Pro) funciona
- [ ] Upgrade (Pro → Premium) funciona
- [ ] Downgrade (Premium → Pro) funciona
- [ ] Downgrade (Pro → Básico) funciona
- [ ] Toast correto aparece (upgrade vs downgrade)
- [ ] Badge "Plano Atual" atualiza corretamente
- [ ] Banco de dados atualiza `plan_type` corretamente
- [ ] Não permite selecionar o mesmo plano atual

### Cancelamento
- [ ] Dialog de confirmação aparece
- [ ] Cancelamento funciona via botão "Confirmar"
- [ ] Botão desabilita após cancelamento
- [ ] Aviso amarelo aparece quando cancelado
- [ ] `cancel_at_period_end` = `true` no banco
- [ ] Status continua `active` após cancelar
- [ ] Não permite cancelar novamente se já cancelado

### PaymentMethodsManager
- [ ] Lista métodos de pagamento corretamente
- [ ] Adicionar novo cartão funciona
- [ ] Remover cartão funciona
- [ ] Badge "Padrão" aparece no cartão padrão
- [ ] Formulário fecha após adicionar

---

## 🐛 PROBLEMAS COMUNS E SOLUÇÕES

### Problema 1: "Subscription não encontrada"
**Causa:** `stripe_subscription_id` não está no banco ou está incorreto
**Solução:** Verificar tabela `subscriptions` e garantir que `stripe_subscription_id` está preenchido

### Problema 2: "Sem permissão para atualizar esta subscription"
**Causa:** Usuário não pertence à organização da subscription
**Solução:** Verificar `users.organization_id` e `subscriptions.organization_id`

### Problema 3: Botão "Cancelar Assinatura" não funciona
**Causa:** Hook `useSubscription` não está retornando subscription
**Solução:** Verificar console e logs da API `/api/stripe/subscriptions/me`

### Problema 4: Upgrade/Downgrade cria nova assinatura em vez de atualizar
**Causa:** `hasActiveSubscription` está `false` ou `subscription.stripe_subscription_id` está vazio
**Solução:** Verificar hook `useSubscription` e garantir que subscription está sendo carregada

---

## 📝 NOTAS IMPORTANTES

1. **Stripe em Modo Teste:**
   - Use cartões de teste do Stripe (4242 4242 4242 4242)
   - As operações não cobram valores reais

2. **Atualização Automática:**
   - Após upgrade/downgrade, a página atualiza automaticamente via `refreshSubscriptions()`
   - Pode demorar 1-2 segundos para refletir mudanças

3. **Cancelamento não é Imediato:**
   - Cancelar assinatura marca para cancelar no final do período
   - Usuário continua tendo acesso até `current_period_end`

4. **Webhooks:**
   - Stripe envia webhooks quando subscription muda
   - Webhooks atualizam o banco automaticamente
   - Verifique logs do webhook se houver problemas de sincronização

---

## ✅ CONCLUSÃO DOS TESTES

Se todos os testes passarem:
- ✅ FASE 1.4 está funcional e pronta para uso
- ✅ Pode prosseguir para FASE 2 (Testes e Qualidade)

Se houver problemas:
- 📝 Anotar qual teste falhou
- 🔍 Verificar console e logs
- 🗄️ Verificar banco de dados
- 🐛 Reportar problema com detalhes

