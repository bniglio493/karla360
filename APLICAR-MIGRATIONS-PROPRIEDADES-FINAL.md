# 🚀 GUIA DEFINITIVO: Aplicar Migrations Sprint 3 - Propriedades

## 🔴 ERRO ANTERIOR

```
ERRO: 42703: a coluna "user_id" não existe
```

**CAUSA:** Já existe uma tabela `properties` antiga com estrutura diferente.

**SOLUÇÃO:** Script COMPLETO que **deleta** as tabelas antigas e **cria** as novas.

---

## ✅ ARQUIVO CORRETO A USAR

```
aplicar-migrations-propriedades-COMPLETO.sql
```

Este arquivo:
- ✅ **DELETA** todas as tabelas antigas (properties, property_images, property_views, property_lead_matches)
- ✅ **DELETA** todas as policies antigas
- ✅ **DELETA** todas as functions antigas
- ✅ **CRIA** tudo do zero com a estrutura correta
- ✅ **NÃO** vai dar erro de "coluna não existe"

---

## 📋 PASSO A PASSO

### **PASSO 1: Abrir Supabase Studio**

1. Abra o navegador
2. Acesse: `http://localhost:54323`
3. Faça login

---

### **PASSO 2: Ir para SQL Editor**

1. No menu lateral esquerdo → **"SQL Editor"** (ícone `</>`)

---

### **PASSO 3: Limpar o Editor**

1. **Apague todo o conteúdo anterior** (que deu erro)

---

### **PASSO 4: Copiar o SQL COMPLETO**

**Opção A - Do Editor (MAIS FÁCIL):**

1. Abra o arquivo: `aplicar-migrations-propriedades-COMPLETO.sql`
2. Selecione tudo: `Cmd+A` (Mac) ou `Ctrl+A` (Windows)
3. Copie: `Cmd+C` (Mac) ou `Ctrl+C` (Windows)
4. Cole no Supabase Studio

**Opção B - Copiar abaixo:**

```sql
-- (cole o conteúdo do arquivo aplicar-migrations-propriedades-COMPLETO.sql)
```

---

### **PASSO 5: EXECUTAR**

1. Clique no botão **"RUN"** (ou `Ctrl+Enter`)
2. Aguarde a execução (deve levar 2-5 segundos)

---

## ✅ RESULTADO ESPERADO

Você verá algo como:

```
Success. No rows returned
```

Ou mensagens como:

```
DROP TABLE
DROP TABLE
DROP TABLE
DROP TABLE
CREATE TABLE
CREATE INDEX
CREATE FUNCTION
CREATE TRIGGER
...
```

---

## 🔍 VERIFICAÇÃO

### **1. Verificar Tabelas Criadas**

1. No menu lateral → **"Table Editor"**
2. Você deve ver 4 novas tabelas:
   - ✅ `properties`
   - ✅ `property_images`
   - ✅ `property_views`
   - ✅ `property_lead_matches`

### **2. Verificar Estrutura de `properties`**

1. Clique na tabela **`properties`**
2. Verifique as colunas:
   - ✅ `id` (uuid, primary key)
   - ✅ `organization_id` (uuid, not null)
   - ✅ `user_id` (uuid, not null) ← **ESTA COLUNA DEVE EXISTIR AGORA!**
   - ✅ `title` (varchar)
   - ✅ `description` (text)
   - ✅ `type` (varchar)
   - ✅ `purpose` (varchar)
   - ✅ `status` (varchar)
   - ✅ ... (e muitas outras)

### **3. Verificar RLS**

1. Clique em qualquer tabela (ex: `properties`)
2. Vá em **"Policies"** (aba superior)
3. Você deve ver policies criadas:
   - ✅ `properties_select_policy`
   - ✅ `properties_insert_policy`
   - ✅ `properties_update_policy`
   - ✅ `properties_delete_policy`

---

## 🎉 SE TUDO DEU CERTO

Digite aqui no chat: **"feito"** ou **"migrations aplicadas com sucesso"**

---

## ❌ SE DEU ERRO

Digite: **"erro: [cole a mensagem de erro aqui]"**

---

## 📊 PRÓXIMOS PASSOS

Após confirmar que as migrations foram aplicadas:

1. ✅ **Criar APIs** (GET, POST, PUT, DELETE) para properties
2. ✅ **Criar Hooks** React (`useProperties`, `usePropertyDetails`)
3. ✅ **Integrar com Frontend** existente (`/dashboard/corretor/properties`)
4. ✅ **Testar CRUD** completo
5. ✅ **Integrar com Portais** (Idealista, OLX, etc.)

---

## 🆘 PRECISA DE AJUDA?

- Digite: **"dúvida"**
- Ou envie print do erro
- Ou descreva o que aconteceu

---

**🚀 Vamos completar o Sprint 3 - Propriedades!**

