# 🚀 GUIA VISUAL - APLICAR MIGRATIONS DE PROPRIEDADES

**Data:** 24/10/2025  
**Sprint:** 3 - Módulo de Propriedades  
**Fase:** DIA 1-2 (Database)  
**Tempo:** 2-3 minutos

---

## ✅ SITUAÇÃO ATUAL

- ✅ **Migrations criadas:** 4 tabelas + RLS
- ✅ **Arquivo pronto:** `aplicar-migrations-propriedades.sql`
- ✅ **Supabase LOCAL rodando:** `http://localhost:54321`
- ❌ **Supabase CLI:** Não instalado (não é problema!)

---

## 📋 PASSO A PASSO (SUPER SIMPLES)

### **PASSO 1: Abrir Supabase Studio**

1. Abra seu navegador
2. Acesse: **http://localhost:54323**
3. Faça login (se necessário)

---

### **PASSO 2: Ir para SQL Editor**

1. No menu lateral esquerdo, clique em **"SQL Editor"**
2. Clique em **"New query"** (botão verde no canto superior direito)

---

### **PASSO 3: Copiar o SQL**

#### **Opção A:** Do arquivo (MAIS FÁCIL)

1. O arquivo já está aberto no seu editor:
   ```
   /Users/brunoniglio/fokus360/aplicar-migrations-propriedades.sql
   ```

2. Selecione TODO o conteúdo: `Cmd+A`

3. Copie: `Cmd+C`

#### **Opção B:** Via terminal

```bash
# Copiar o arquivo para a área de transferência
cat /Users/brunoniglio/fokus360/aplicar-migrations-propriedades.sql | pbcopy
```

---

### **PASSO 4: Colar e Executar**

1. No SQL Editor do Supabase, cole o conteúdo: `Cmd+V`

2. Clique no botão **"RUN"** (ou pressione `Cmd+Enter`)

3. Aguarde ~5-10 segundos

4. Deve aparecer: ✅ **"Success"** ou **"Completed successfully"**

---

### **PASSO 5: Verificar**

1. No menu lateral, clique em **"Table Editor"**

2. Confirme que apareceram **4 NOVAS TABELAS:**

   | Tabela | Descrição |
   |--------|-----------|
   | ✅ `properties` | Propriedades imobiliárias |
   | ✅ `property_images` | Fotos das propriedades |
   | ✅ `property_views` | Analytics de visualizações |
   | ✅ `property_lead_matches` | Matching IA com leads |

3. Clique em cada tabela e verifique:
   - ✅ Colunas criadas
   - ✅ RLS habilitado (ícone de cadeado 🔒)

---

## 🔍 TESTES RÁPIDOS (OPCIONAL)

### **Teste 1: Verificar se as tabelas existem**

No SQL Editor, execute:

```sql
SELECT COUNT(*) FROM properties;
SELECT COUNT(*) FROM property_images;
SELECT COUNT(*) FROM property_views;
SELECT COUNT(*) FROM property_lead_matches;
```

**Resultado esperado:** `0` (zero) em todas - significa que as tabelas existem mas estão vazias. ✅

---

### **Teste 2: Verificar RLS**

```sql
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename IN ('properties', 'property_images', 'property_views', 'property_lead_matches');
```

**Resultado esperado:** `rowsecurity = true` em todas. ✅

---

### **Teste 3: Listar Policies**

```sql
SELECT tablename, policyname 
FROM pg_policies 
WHERE tablename LIKE 'propert%'
ORDER BY tablename, policyname;
```

**Resultado esperado:** Lista de 16+ policies. ✅

---

## 🐛 PROBLEMAS COMUNS

### ❌ Erro: "relation 'properties' already exists"

**Significado:** A tabela JÁ FOI CRIADA antes!

**Solução:** Tudo certo! Você pode:
- Pular este passo (já está feito) ✅
- Ou deletar e recriar (veja abaixo)

**Para recriar (CUIDADO: deleta dados):**

```sql
DROP TABLE IF EXISTS property_lead_matches CASCADE;
DROP TABLE IF EXISTS property_views CASCADE;
DROP TABLE IF EXISTS property_images CASCADE;
DROP TABLE IF EXISTS properties CASCADE;

-- Depois execute o arquivo de novo
```

---

### ❌ Erro: "permission denied for schema public"

**Solução:** Use as credenciais corretas do Supabase LOCAL:

- **URL:** `http://localhost:54321`
- **Service Role Key:** Verifique em `.env.local`

---

### ❌ Erro: Syntax error near '\echo'

**Solução:** O comando `\echo` é específico do `psql`. 

**Opções:**
1. Ignore o erro (não afeta a execução)
2. Remova todas as linhas com `\echo` antes de rodar

---

## ✅ CHECKLIST FINAL

Antes de continuar para DIA 3-4, confirme:

- [ ] 4 tabelas criadas (`properties`, `property_images`, `property_views`, `property_lead_matches`)
- [ ] RLS habilitado em todas as tabelas (ícone 🔒)
- [ ] Teste SQL executado sem erro (`SELECT COUNT(*)`)
- [ ] Policies criadas (16+)

---

## 🎯 PRÓXIMOS PASSOS

### **Depois de aplicar as migrations:**

1. ✅ Me avise aqui: **"Migrations aplicadas!"**

2. ✅ Eu vou continuar com **DIA 3-4: APIs CRUD**

3. ✅ Vamos criar:
   - `src/lib/properties/crud.ts`
   - `src/app/api/properties/route.ts`
   - `src/app/api/properties/[id]/route.ts`
   - Hooks React
   - Testes

---

## 📊 ESTATÍSTICAS

| Métrica | Valor |
|---------|-------|
| **Tabelas** | 4 |
| **Colunas total** | 50+ |
| **Índices** | 18+ |
| **Triggers** | 5 |
| **Functions** | 8 |
| **Policies** | 16+ |
| **Linhas SQL** | ~800 |
| **Tamanho** | 10.3 KB |

---

## 🆘 PRECISA DE AJUDA?

1. **Tire print da tela** do erro
2. **Copie a mensagem de erro** completa
3. **Me envie** e eu vou resolver!

---

**Criado em:** 24/10/2025  
**Autor:** IA Assistant  
**Sprint:** 3 - Propriedades  
**Status:** ⏳ Aguardando aplicação

🚀 **VAMOS LÁ!**

