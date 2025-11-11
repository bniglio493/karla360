# 🚀 Criar Bucket "documents" no Supabase Storage

## ⚠️ ERRO ATUAL
```
Bucket de storage não encontrado. Por favor, crie o bucket "documents" no Supabase Storage.
```

## ✅ SOLUÇÃO RÁPIDA (2 minutos)

### Opção 1: Via Supabase Dashboard (Recomendado)

1. **Acesse o Supabase Dashboard**
   - URL: https://supabase.com/dashboard
   - Selecione seu projeto

2. **Vá para Storage**
   - No menu lateral, clique em **"Storage"**

3. **Crie o Bucket**
   - Clique no botão **"New bucket"** ou **"Create bucket"**
   - Preencha o formulário:
     ```
     Name: documents
     Public bucket: ✅ (MARQUE ESTA OPÇÃO!)
     File size limit: 52428800 (50 MB em bytes) - OPCIONAL
     Allowed MIME types: (deixe em branco)
     ```
   - Clique em **"Create bucket"**

4. **Pronto!** ✅
   - O bucket será criado e você poderá fazer upload de documentos

---

### Opção 2: Via Supabase Studio (Local)

Se estiver usando Supabase local:

1. **Acesse o Supabase Studio**
   - URL: http://localhost:54323

2. **Vá para Storage**
   - No menu lateral, clique em **"Storage"**

3. **Crie o Bucket**
   - Clique no botão **"New bucket"**
   - Preencha:
     ```
     Name: documents
     Public bucket: ✅ (MARQUE!)
     ```
   - Clique em **"Create bucket"**

---

## 🔐 Configurar Políticas de Storage (Opcional mas Recomendado)

Após criar o bucket, configure as políticas de segurança:

1. **No Storage, selecione o bucket `documents`**
2. **Vá para a aba "Policies"**
3. **Crie as seguintes políticas:**

### Política 1: Upload (INSERT)
```sql
CREATE POLICY "Allow authenticated users to upload documents"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'documents' 
  AND auth.role() = 'authenticated'
);
```

### Política 2: Visualização (SELECT)
```sql
CREATE POLICY "Allow authenticated users to view documents"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'documents' 
  AND auth.role() = 'authenticated'
);
```

### Política 3: Exclusão (DELETE)
```sql
CREATE POLICY "Allow authenticated users to delete documents"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'documents' 
  AND auth.role() = 'authenticated'
);
```

---

## ✅ Verificação

Após criar o bucket:

1. **Teste o upload novamente**
   - Tente fazer upload de um documento pela propriedade
   - Deve funcionar sem erros

2. **Verifique no Storage**
   - Vá em Storage > documents
   - Você deve ver os arquivos enviados

---

## 🆘 Problemas Comuns

### "Bucket já existe"
- Se o bucket já existir, você pode usá-lo diretamente
- Verifique se está marcado como "Public bucket"

### "Sem permissão"
- Verifique se as políticas de storage estão configuradas
- Certifique-se de estar autenticado

### "Arquivo muito grande"
- Verifique o limite de tamanho do bucket
- Padrão: 50MB (52428800 bytes)

---

## 📝 Notas

- O bucket **DEVE** ser público para que os documentos sejam acessíveis
- O nome do bucket **DEVE** ser exatamente `documents` (sem espaços, minúsculas)
- Após criar o bucket, recarregue a página e tente novamente




