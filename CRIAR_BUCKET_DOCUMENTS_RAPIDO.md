# 🚀 Criar Bucket "documents" - GUIA RÁPIDO

## ⚠️ IMPORTANTE
Este bucket será usado por:
- ✅ Página de Documentos: `/dashboard/corretor/documents`
- ✅ Página de Propriedades: Documentos vinculados às propriedades

**É o MESMO bucket para ambos!**

---

## 📋 PASSO A PASSO (2 minutos)

### 1. Acesse o Supabase Dashboard

**Opção A: Supabase Cloud (Produção)**
- URL: https://supabase.com/dashboard
- Selecione seu projeto

**Opção B: Supabase Local (Desenvolvimento)**
- URL: http://localhost:54323
- Ou: http://127.0.0.1:54323

---

### 2. Vá para Storage

1. No menu lateral ESQUERDO, clique em **"Storage"**
2. Você verá a lista de buckets (pode estar vazia)

---

### 3. Criar o Bucket

1. Clique no botão **"New bucket"** ou **"Create bucket"** ou **"+"**
2. Preencha o formulário:

```
┌─────────────────────────────────────────┐
│  Create a new bucket                    │
├─────────────────────────────────────────┤
│                                         │
│  Name: documents                        │  ← EXATAMENTE ISSO (minúsculas)
│                                         │
│  ☑ Public bucket                        │  ← MARCAR ESTA OPÇÃO!
│                                         │
│  File size limit: 52428800              │  ← 50 MB (opcional)
│                                         │
│  Allowed MIME types: (deixar vazio)    │
│                                         │
│  [Cancel]  [Create bucket]              │
└─────────────────────────────────────────┘
```

**Configurações:**
- ✅ **Name**: `documents` (exatamente assim, minúsculas, sem espaços)
- ✅ **Public bucket**: MARQUE esta opção (muito importante!)
- ⚠️ **File size limit**: `52428800` (50 MB) - opcional
- ⚠️ **Allowed MIME types**: Deixe em branco

3. Clique em **"Create bucket"**

---

### 4. Verificar se foi criado

Após criar, você deve ver:
```
Storage
  └── documents  ← Seu bucket novo! 🎉
```

---

### 5. Testar

1. **Teste na página de Documentos:**
   - Acesse: http://localhost:3000/dashboard/corretor/documents
   - Clique em "Novo Documento"
   - Faça upload de um arquivo
   - Deve funcionar! ✅

2. **Teste na página de Propriedades:**
   - Acesse: http://localhost:3000/dashboard/corretor/properties
   - Abra uma propriedade
   - Vá na aba "Documentos"
   - Clique em "Adicionar Documento"
   - Faça upload de um arquivo
   - Deve funcionar! ✅

---

## 🔐 Configurar Políticas (Opcional mas Recomendado)

Após criar o bucket, configure as políticas de segurança:

### Passo 1: Abrir Policies
1. No Storage, clique no bucket `documents`
2. Vá para a aba **"Policies"**

### Passo 2: Criar Políticas

#### Política 1: Upload (INSERT)
```sql
CREATE POLICY "Allow authenticated users to upload documents"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'documents' 
  AND auth.role() = 'authenticated'
);
```

#### Política 2: Visualização (SELECT)
```sql
CREATE POLICY "Allow authenticated users to view documents"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'documents' 
  AND auth.role() = 'authenticated'
);
```

#### Política 3: Exclusão (DELETE)
```sql
CREATE POLICY "Allow authenticated users to delete documents"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'documents' 
  AND auth.role() = 'authenticated'
);
```

**Como criar:**
1. Clique em **"New policy"**
2. Selecione **"Create policy from scratch"**
3. Cole o SQL da política
4. Clique em **"Review"** e depois **"Save policy"**
5. Repita para as outras políticas

---

## ✅ Verificação Final

Após criar o bucket e configurar as políticas:

1. ✅ Bucket `documents` criado
2. ✅ Bucket marcado como "Public bucket"
3. ✅ Políticas de storage configuradas (opcional)
4. ✅ Upload funciona na página de Documentos
5. ✅ Upload funciona na página de Propriedades

---

## 🆘 Problemas Comuns

### "Bucket já existe"
- ✅ Perfeito! Use o bucket existente
- Verifique se está marcado como "Public bucket"

### "Sem permissão para fazer upload"
- Verifique se as políticas de storage estão configuradas
- Certifique-se de estar autenticado

### "Arquivo muito grande"
- Verifique o limite de tamanho do bucket
- Padrão: 50MB (52428800 bytes)

### "Bucket not found"
- Verifique se o nome está exatamente `documents` (minúsculas)
- Verifique se está no projeto correto do Supabase

---

## 📝 Notas Importantes

- ⚠️ O bucket **DEVE** ser público para que os documentos sejam acessíveis
- ⚠️ O nome do bucket **DEVE** ser exatamente `documents` (sem espaços, minúsculas)
- ⚠️ Este é o **MESMO bucket** usado em ambas as páginas
- ⚠️ Após criar o bucket, recarregue a página e tente novamente

---

## 🎯 Resumo

1. Acesse Supabase Dashboard > Storage
2. Clique em "New bucket"
3. Nome: `documents`
4. Marque "Public bucket"
5. Clique em "Create bucket"
6. Pronto! ✅

**Tempo estimado: 2 minutos**




