# 🚀 Guia de Deploy - Sistema de Documentos

## ⚠️ Importante
O MCP Supabase está em modo read-only. Você precisa aplicar as configurações manualmente no Supabase Dashboard.

---

## 📋 Passo 1: Aplicar Migração do Banco de Dados

### Opção A: Via Supabase Dashboard (Recomendado)

1. **Acesse o Supabase Dashboard**
   - URL: https://supabase.com/dashboard
   - Selecione seu projeto

2. **Navegue até SQL Editor**
   - Menu lateral: **SQL Editor**

3. **Copie e cole o conteúdo do arquivo**
   - Abra: `supabase/migrations/043_create_documents_table.sql`
   - Copie TODO o conteúdo
   - Cole no SQL Editor

4. **Execute a query**
   - Clique em **Run** ou pressione `Ctrl/Cmd + Enter`
   - Aguarde a execução completa
   - Verifique se apareceu "Success"

### Opção B: Via Supabase CLI (Local)

```bash
# Se estiver usando Supabase local
cd /Users/brunoniglio/fokus360
supabase db reset
```

---

## 📋 Passo 2: Criar Storage Bucket

1. **Acesse Storage no Dashboard**
   - Menu lateral: **Storage**
   
2. **Clique em "New bucket"**
   
3. **Configure o bucket:**
   ```
   Name: documents
   Public bucket: ✅ (ativar)
   File size limit: 52428800 (50 MB em bytes)
   Allowed MIME types: (deixar em branco)
   ```
   
4. **Clique em "Create bucket"**

---

## 📋 Passo 3: Configurar Storage Policies

1. **No Storage, selecione o bucket `documents`**

2. **Vá para a aba "Policies"**

3. **Crie a Política 1: Allow authenticated users to upload**
   
   Clique em "New policy" > "Create policy from scratch"
   
   ```sql
   CREATE POLICY "Allow authenticated users to upload documents"
   ON storage.objects FOR INSERT
   WITH CHECK (
     bucket_id = 'documents' 
     AND auth.role() = 'authenticated'
   );
   ```
   
   - Name: `Allow authenticated users to upload documents`
   - Operation: `INSERT (Allow INSERT operations)`
   - Target roles: `authenticated`
   - USING expression: `(bucket_id = 'documents' AND auth.role() = 'authenticated')`
   - WITH CHECK expression: `(bucket_id = 'documents' AND auth.role() = 'authenticated')`

4. **Crie a Política 2: Allow authenticated users to view**
   
   ```sql
   CREATE POLICY "Allow authenticated users to view documents"
   ON storage.objects FOR SELECT
   USING (
     bucket_id = 'documents'
     AND auth.role() = 'authenticated'
   );
   ```
   
   - Name: `Allow authenticated users to view documents`
   - Operation: `SELECT (Allow SELECT operations)`
   - Target roles: `authenticated`
   - USING expression: `(bucket_id = 'documents' AND auth.role() = 'authenticated')`

5. **Crie a Política 3: Allow authenticated users to delete**
   
   ```sql
   CREATE POLICY "Allow authenticated users to delete documents"
   ON storage.objects FOR DELETE
   USING (
     bucket_id = 'documents'
     AND auth.role() = 'authenticated'
   );
   ```
   
   - Name: `Allow authenticated users to delete documents`
   - Operation: `DELETE (Allow DELETE operations)`
   - Target roles: `authenticated`
   - USING expression: `(bucket_id = 'documents' AND auth.role() = 'authenticated')`

---

## 📋 Passo 4: Verificar Variáveis de Ambiente

Abra o terminal e verifique se as variáveis estão configuradas:

```bash
# No arquivo .env.local
cat .env.local | grep SUPABASE
```

Deve conter:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anon
SUPABASE_SERVICE_ROLE_KEY=sua_chave_service_role
```

Se não existir, copie do `.env.example`:
```bash
cp .env.example .env.local
```

Edite o `.env.local` com suas credenciais do Supabase.

---

## 📋 Passo 5: Testar a Funcionalidade

### 1. Inicie o servidor (se ainda não estiver rodando)

```bash
cd /Users/brunoniglio/fokus360
npm run dev
```

### 2. Acesse a página de documentos

Abra no navegador:
```
http://localhost:3000/dashboard/corretor/documents
```

### 3. Teste o Upload

1. Clique no botão **"Upload"** ou **"Novo Documento"**
2. Selecione um arquivo (exemplo: PDF, imagem, etc.)
3. Preencha os campos:
   - Categoria
   - Descrição (opcional)
   - Tags (opcional)
4. Clique em enviar
5. Verifique se o arquivo aparece na lista

### 4. Teste os Filtros

- Teste filtro por categoria
- Teste filtro por tipo
- Teste busca por nome

### 5. Teste Download

- Clique no ícone de download em um documento
- Verifique se o arquivo é baixado

---

## ✅ Verificação Final

Certifique-se de que tudo está funcionando:

- [ ] Tabela `documents` criada no banco
- [ ] Enums `document_status` e `document_type` criados
- [ ] Bucket `documents` criado no Storage
- [ ] 3 políticas de storage configuradas
- [ ] Variáveis de ambiente configuradas
- [ ] Upload de arquivos funciona
- [ ] Listagem de documentos funciona
- [ ] Filtros funcionam
- [ ] Download funciona

---

## 🐛 Troubleshooting

### Erro: "bucket not found"

**Problema**: Bucket não foi criado
**Solução**: Volte ao Passo 2 e crie o bucket `documents`

### Erro: "permission denied"

**Problema**: Políticas de storage não configuradas
**Solução**: Volte ao Passo 3 e verifique as 3 políticas

### Erro: "Unauthorized"

**Problema**: Variáveis de ambiente não configuradas
**Solução**: Verifique o Passo 4 e configure o `.env.local`

### Documentos não aparecem

**Problema**: RLS (Row Level Security) bloqueando acesso
**Solução**: 
1. Verifique se o usuário tem membership na organization
2. Verifique se as políticas RLS foram criadas corretamente

### Upload falha

**Problema**: Serviço não configurado
**Solução**: 
1. Verifique se `SUPABASE_SERVICE_ROLE_KEY` está no `.env.local`
2. Reinicie o servidor: `npm run dev`

---

## 📊 Estrutura Final

Após aplicar todos os passos, você terá:

```
supabase/
  └── storage/
      └── documents/              # Bucket criado
          └── {organization_id}/  # Pastas por organização
              └── {arquivos}      # Arquivos de upload

public/
  └── databases/
      └── postgres/
          └── tables/
              └── documents       # Tabela criada
```

---

## 🎉 Pronto!

Agora a página de documentos está 100% funcional e pronta para uso em produção!

Para mais detalhes, consulte: `IMPLEMENTACAO_DOCUMENTOS_COMPLETA.md`
