# 🚀 APLICAR MIGRATION DE RLS - GUIA RÁPIDO

**FASE 1.2 - Passo 1 de 3**

---

## ✅ PASSO 1: Aplicar Migration (5 minutos)

### Método Recomendado: Via Supabase Dashboard

1. **Acesse o Supabase Studio Local:**
   ```
   http://localhost:54323
   ```

2. **Vá para SQL Editor:**
   - Menu lateral → **SQL Editor** (ícone `</>`)
   - Ou: **Database** → **SQL Editor**

3. **Abra o arquivo da migration:**
   ```
   supabase/migrations/20250129_01_review_and_fix_rls.sql
   ```

4. **Copie TODO o conteúdo:**
   - Selecione tudo: `Cmd+A` (Mac) ou `Ctrl+A` (Windows)
   - Copie: `Cmd+C` ou `Ctrl+C`

5. **Cole no SQL Editor do Supabase**

6. **Execute:**
   - Clique em **RUN** ou pressione `Ctrl+Enter`

7. **Aguarde resultado:**
   - Deve aparecer: "Success" ou "No rows returned"
   - Pode aparecer alguns avisos sobre "already exists" (normal)

---

## ✅ PASSO 2: Executar Teste de Segurança (2 minutos)

Após aplicar a migration, execute:

```bash
npx ts-node src/scripts/test-rls-security.ts
```

**Resultado esperado:**
- ✅ Testes aprovados: 2
- ❌ Testes falhados: 0

Se algum teste falhar, me avise para corrigir as políticas.

---

## ✅ PASSO 3: Validar Dashboards (10 minutos)

Teste manualmente cada dashboard:

1. **Dashboard Corretor:**
   - Acesse: `http://localhost:3000/dashboard/corretor`
   - Verifique se os dados aparecem
   - Verifique console do navegador (F12) por erros

2. **Dashboard Admin:**
   - Acesse: `http://localhost:3000/admin/analytics`
   - Verifique se os dados aparecem

3. **Dashboard Broker:**
   - Acesse: `http://localhost:3000/dashboard/broker`
   - Verifique se os dados aparecem

4. **Dashboard Imobiliária:**
   - Acesse: `http://localhost:3000/dashboard/imobiliaria`
   - Verifique se os dados aparecem

**Se algum dashboard não funcionar:**
- Verifique o console do navegador (F12)
- Me avise com a mensagem de erro

---

## 📋 CHECKLIST FINAL

Após completar os 3 passos, marque:

- [ ] Migration aplicada sem erros
- [ ] Teste de segurança passou (2/2)
- [ ] Dashboard Corretor funciona
- [ ] Dashboard Admin funciona  
- [ ] Dashboard Broker funciona
- [ ] Dashboard Imobiliária funciona
- [ ] Nenhum erro no console do navegador

---

## ✅ Se Tudo OK

Após validar tudo, podemos:
1. Marcar FASE 1.2 como COMPLETA
2. Avançar para FASE 1.3 (Correção de Triggers)

---

**Tempo Total Estimado:** ~17 minutos

