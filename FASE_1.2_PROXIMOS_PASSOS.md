# 🎯 FASE 1.2 - Próximos Passos Recomendados

**Status Atual:** ~40% completo  
**Data:** 29/01/2025

---

## ✅ O que já foi feito:

1. ✅ Migration criada (`20250129_01_review_and_fix_rls.sql`)
2. ✅ Teste de segurança criado (`src/scripts/test-rls-security.ts`)
3. ✅ Script de verificação criado (`scripts/check-rls-status.js`)
4. ✅ Plano atualizado

---

## 🔄 Próximos Passos (ordem recomendada):

### **1. Aplicar Migration Localmente** 🔴 PRIORITÁRIO

**Objetivo:** Testar a migration em ambiente seguro antes de staging/produção

**Opções:**

#### Opção A: Via Supabase CLI (recomendado)
```bash
# Verificar migrations pendentes
supabase migration list

# Aplicar migration
supabase migration up

# Verificar status
supabase db reset  # Se precisar resetar e aplicar tudo
```

#### Opção B: Via Supabase Dashboard
1. Acessar Supabase Dashboard
2. Ir em Database > Migrations
3. Copiar conteúdo de `supabase/migrations/20250129_01_review_and_fix_rls.sql`
4. Executar SQL diretamente no SQL Editor

#### Opção C: Via MCP Supabase (se configurado)
```bash
# Usar mcp_supabase_apply_migration
```

**⚠️ IMPORTANTE:**
- Fazer backup do banco ANTES de aplicar
- Aplicar primeiro em ambiente de desenvolvimento/local
- Verificar se não há erros durante a aplicação

---

### **2. Executar Teste de Segurança** 🟡

Após aplicar a migration, validar que está funcionando:

```bash
# Executar teste de segurança
npx ts-node src/scripts/test-rls-security.ts

# Ou usar o script completo
./scripts/test-rls-after-migration.sh
```

**O que o teste verifica:**
- ✅ Usuário não vê dados de outras organizações
- ✅ Políticas RLS funcionam corretamente
- ✅ Isolamento de dados entre organizações

---

### **3. Verificar Queries dos Dashboards** 🟡

Testar se os serviços de métricas ainda funcionam com RLS:

**Serviços a testar:**
- `getCorretorDashboardMetrics` - `/dashboard/corretor`
- `getAdminDashboardMetrics` - `/admin/analytics`
- `getBrokerDashboardMetrics` - `/dashboard/broker`
- `getImobiliariaDashboardMetrics` - `/dashboard/imobiliaria`
- `getLeadershipDashboardMetrics` - `/dashboard/leadership`

**Como testar:**
1. Fazer login como usuário de teste
2. Acessar cada dashboard
3. Verificar se os dados aparecem corretamente
4. Verificar console do navegador por erros

---

### **4. Testar Queries Críticas** 🟡

Verificar se outras funcionalidades ainda funcionam:

- ✅ Listagem de leads (pipeline kanban)
- ✅ Listagem de mensagens (inbox)
- ✅ Criação/edição de leads
- ✅ Criação/edição de contatos
- ✅ Criação/edição de propriedades

---

### **5. Monitorar Logs** 🟢

Após aplicar, monitorar por 1-2 horas:

- Verificar logs do Supabase por erros de permissão
- Verificar console do navegador
- Verificar se há usuários reportando problemas

---

## 📋 Checklist de Validação:

Após aplicar a migration, marcar como completo:

- [ ] Migration aplicada sem erros
- [ ] Teste de segurança passou
- [ ] Dashboard Corretor funciona
- [ ] Dashboard Admin funciona
- [ ] Dashboard Broker funciona
- [ ] Dashboard Imobiliária funciona
- [ ] Dashboard Leadership funciona
- [ ] Pipeline de leads funciona
- [ ] Inbox de mensagens funciona
- [ ] Nenhum erro de permissão nos logs
- [ ] Performance não degradou

---

## 🚨 Se Algo Quebrar:

**Rollback rápido:**
```sql
-- Desabilitar RLS temporariamente (apenas se necessário)
ALTER TABLE <tabela> DISABLE ROW LEVEL SECURITY;
```

**Correção:**
1. Identificar qual tabela/política está causando problema
2. Revisar política RLS específica
3. Corrigir política ou ajustar query
4. Testar novamente

---

## ✅ Depois de Validar Localmente:

1. Aplicar em staging
2. Testar em staging por 48h
3. Validar com usuários de teste
4. Aplicar em produção (após aprovação)

---

## 🎯 Ordem Recomendada:

**AGORA:**
1. ✅ Aplicar migration localmente
2. ✅ Executar teste de segurança
3. ✅ Validar dashboards manualmente

**DEPOIS (se tudo ok):**
4. Marcar FASE 1.2 como completa
5. Avançar para FASE 1.3 (Correção de Triggers)

---

**Criado em:** 29/01/2025  
**Última atualização:** 29/01/2025

