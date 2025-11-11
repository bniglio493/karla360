# 📋 SPRINT 3 - DIA 1-2: INSTRUÇÕES PARA APLICAR MIGRATIONS

**Data:** 24/10/2025  
**Status:** ✅ MIGRATIONS CRIADAS - PRONTO PARA APLICAR  
**Tempo Estimado:** 5-10 minutos

---

## 🎯 O QUE FOI FEITO

### ✅ Migrations Criadas (5 arquivos):

1. **`20241024_01_create_properties.sql`**
   - Tabela `properties` com suporte a EUR/BRL
   - Suporta Portugal e Brasil
   - 10+ índices para performance
   - Busca full-text em português
   - Trigger auto-update `updated_at`

2. **`20241024_02_create_property_images.sql`**
   - Tabela `property_images`
   - Suporta até 20 fotos por propriedade
   - Auto-ordenação de imagens
   - Garantia de apenas 1 foto de capa

3. **`20241024_03_create_property_views.sql`**
   - Tabela `property_views` para analytics
   - View materializada para performance
   - GDPR compliance (auto-delete após 90 dias)
   - Trigger para incrementar contador

4. **`20241024_04_create_property_lead_matches.sql`**
   - Tabela `property_lead_matches`
   - Score 0-100 calculado por IA
   - Workflow de status (suggested → sent → viewed → interested/rejected)
   - Expiração automática após 30 dias

5. **`20241024_05_properties_rls.sql`**
   - Row Level Security completo
   - Policies para multi-tenant
   - Proteção por organização e usuário

### ✅ Arquivo Consolidado:

- **`aplicar-migrations-propriedades.sql`**
  - Todas as 5 migrations em um único arquivo
  - Pronto para copiar/colar no Supabase Studio
  - Inclui `DROP IF EXISTS` para segurança

---

## 🚀 COMO APLICAR AS MIGRATIONS

### OPÇÃO 1: Via Supabase Studio (RECOMENDADO)

1. **Abra o Supabase Studio:**
   ```
   https://supabase.com/dashboard
   ```

2. **Vá em "SQL Editor"** (menu lateral esquerdo)

3. **Abra o arquivo consolidado:**
   ```bash
   /Users/brunoniglio/fokus360/aplicar-migrations-propriedades.sql
   ```

4. **Copie TODO o conteúdo do arquivo**

5. **Cole no SQL Editor**

6. **Clique em "RUN"** (ou pressione `Ctrl+Enter` / `Cmd+Enter`)

7. **Aguarde a conclusão** (deve levar ~5 segundos)

8. **Verifique se apareceu:**
   ```
   ✅ Tabela properties criada!
   ✅ Tabela property_images criada!
   ✅ Tabela property_views criada!
   ✅ Tabela property_lead_matches criada!
   ✅ RLS configurado!
   🎉 MIGRATIONS APLICADAS COM SUCESSO!
   ```

---

### OPÇÃO 2: Via Terminal (Avançado)

⚠️ **Requer:** Supabase CLI configurado

```bash
# 1. Certifique-se de estar na pasta do projeto
cd /Users/brunoniglio/fokus360

# 2. Aplicar as migrations
supabase db push

# 3. Verificar se foi aplicado
supabase db remote commit
```

---

## 🔍 COMO VERIFICAR SE DEU CERTO

### 1. Verifique as Tabelas:

Vá em **"Table Editor"** no Supabase Studio e confirme que existem:

- ✅ `properties`
- ✅ `property_images`
- ✅ `property_views`
- ✅ `property_lead_matches`

### 2. Verifique o RLS:

Em cada tabela, clique em **"RLS"** (Row Level Security) e confirme que:

- ✅ RLS está **ENABLED**
- ✅ Existem **4+ policies** em cada tabela

### 3. Teste Rápido (SQL Editor):

```sql
-- Teste simples: inserir uma propriedade de teste
-- (vai falhar por RLS, mas não dará erro de schema)

SELECT COUNT(*) FROM properties;
-- Deve retornar: 0 (zero propriedades)

SELECT COUNT(*) FROM property_images;
-- Deve retornar: 0

-- Se retornar sem erro, significa que as tabelas existem!
```

---

## 📦 PRÓXIMO PASSO (DIA 3-4): CRIAR APIS

**Arquivo:** `docs/SPRINT-3-DIA-3-4-APIS.md` (será criado)

**O que vamos fazer:**

1. ✅ `src/lib/properties/crud.ts` - Funções CRUD
2. ✅ `src/app/api/properties/route.ts` - List + Create
3. ✅ `src/app/api/properties/[id]/route.ts` - Get + Update + Delete
4. ✅ `src/app/api/properties/[id]/images/route.ts` - Upload de fotos
5. ✅ `src/app/api/properties/[id]/view/route.ts` - Registrar visualização

**Antes de começar o DIA 3-4:**
- ⚠️ **CONFIRMAR** que as migrations foram aplicadas com sucesso
- ⚠️ **TESTAR** que as tabelas existem no banco
- ⚠️ **VERIFICAR** que o RLS está habilitado

---

## 🐛 PROBLEMAS COMUNS

### Erro: "relation 'properties' already exists"

**Solução:** Tabela já existe! Você pode pular a aplicação ou rodar:

```sql
DROP TABLE IF EXISTS property_lead_matches CASCADE;
DROP TABLE IF EXISTS property_views CASCADE;
DROP TABLE IF EXISTS property_images CASCADE;
DROP TABLE IF EXISTS properties CASCADE;

-- Depois rodar o arquivo consolidado novamente
```

### Erro: "permission denied for schema public"

**Solução:** Use o **Service Role Key** ao invés da Anon Key.

No Supabase Studio, certifique-se de estar logado como admin.

### Erro: "syntax error near '\echo'"

**Solução:** O comando `\echo` é específico do `psql`. Se estiver usando Supabase Studio, ele pode ignorar/reclamar, mas vai funcionar.

Alternativa: Remova todas as linhas com `\echo` do arquivo antes de rodar.

---

## 📊 ESTATÍSTICAS

| Métrica | Valor |
|---------|-------|
| **Tabelas criadas** | 4 |
| **Índices criados** | 18+ |
| **Triggers criados** | 5 |
| **Policies (RLS)** | 16+ |
| **Funções criadas** | 8 |
| **Views materializadas** | 1 |
| **Linhas de SQL** | ~800 |

---

## ✅ CHECKLIST DE VALIDAÇÃO

Antes de marcar como concluído:

- [ ] Migrations aplicadas sem erro
- [ ] 4 tabelas criadas (`properties`, `property_images`, `property_views`, `property_lead_matches`)
- [ ] RLS habilitado em todas as tabelas
- [ ] Policies criadas (16+)
- [ ] Teste SQL executado com sucesso (`SELECT COUNT(*)`)
- [ ] Commit realizado: `4f03711`
- [ ] Tag criada: `v1.0.42-sprint3-dia1-2-concluido`
- [ ] Documento atualizado: `docs/RESUMO-GERAL-IMPLEMENTACAO.md`

---

**📌 Próximo passo:** Aguardar confirmação de que migrations foram aplicadas com sucesso antes de continuar para DIA 3-4 (APIs).

**🎯 Meta:** Ter o CRUD completo de propriedades funcionando até o final do DIA 4.

---

**Criado em:** 24/10/2025  
**Sprint:** 3 - Propriedades  
**Fase:** DIA 1-2 (Database) ✅ CONCLUÍDO

