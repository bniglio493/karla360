# 🏠 CONFIGURAR BUCKET SUPABASE LOCAL - PASSO A PASSO

**Tempo estimado:** 10 minutos  
**Dificuldade:** ⭐ Fácil (só clicar em botões)

---

## 📍 PASSO 1: Abrir Supabase Studio

1. Abra seu navegador
2. Acesse: **http://localhost:54323**
3. Você deve ver o Supabase Studio (interface visual)

---

## 📍 PASSO 2: Ir para Storage

1. No menu lateral **ESQUERDO**, procure por **"Storage"**
2. Clique em **"Storage"**
3. Você verá a página de Storage (pode estar vazia se não tiver buckets)

---

## 📍 PASSO 3: Criar Bucket

### **3.1 Clicar em "New bucket"**

- Procure o botão **"New bucket"** ou **"Create bucket"** ou **"+"**
- Clique nele

### **3.2 Preencher o formulário**

Você verá um formulário. Preencha assim:

```
┌─────────────────────────────────────────┐
│  Create a new bucket                    │
├─────────────────────────────────────────┤
│                                         │
│  Name: property-images                  │  ← EXATAMENTE ISSO
│                                         │
│  □ File size limit                      │  ← NÃO marcar
│                                         │
│  ☑ Public bucket                        │  ← MARCAR ISSO!
│                                         │
│  [Cancel]  [Create bucket]              │
└─────────────────────────────────────────┘
```

**IMPORTANTE:**
- ✅ Nome: `property-images` (exatamente assim, sem espaços)
- ✅ Marcar: **"Public bucket"** (checkbox)
- ❌ NÃO marcar "File size limit"

### **3.3 Clicar em "Create bucket"**

- Clique no botão verde/azul **"Create bucket"**
- Bucket será criado!

---

## 📍 PASSO 4: Verificar Bucket Criado

Após criar, você deve ver:

```
Storage
  └── property-images  ← Seu bucket novo! 🎉
```

Se ver isso, ótimo! Prossiga para o próximo passo.

---

## 📍 PASSO 5: Configurar Policies (RLS)

**IMPORTANTE:** Isso garante que apenas usuários autorizados podem fazer upload/deletar.

### **5.1 Acessar Policies**

1. Clique no bucket **"property-images"** (que você acabou de criar)
2. Procure uma aba chamada **"Policies"** no topo
3. Clique em **"Policies"**

**OU, se não encontrar:**

1. No menu lateral esquerdo, procure **"Authentication"** ou **"Database"**
2. Procure **"Policies"** ou **"RLS Policies"**
3. Filtre por `storage.objects` ou procure policies de Storage

### **5.2 Criar Policy 1: Public Read (SELECT)**

**O que faz:** Permite que qualquer pessoa **veja** as fotos (necessário para portais públicos)

**Como criar:**

1. Clique em **"New Policy"** ou **"Create Policy"**
2. Escolha **"Create a policy from scratch"** (se aparecer opções)
3. Preencha:

```
Policy name: public_read_property_images
Table: storage.objects
Operation: SELECT (marcar apenas essa)

WITH CHECK expression (pode deixar vazio)

USING expression:
bucket_id = 'property-images'
```

**SQL direto (se preferir):**

Se tiver uma opção "SQL Editor" ou preferir colar SQL:

```sql
CREATE POLICY "public_read_property_images"
ON storage.objects FOR SELECT
USING (bucket_id = 'property-images');
```

4. Clique em **"Save"** ou **"Create Policy"**

---

### **5.3 Criar Policy 2: Authenticated Insert (INSERT)**

**O que faz:** Permite que usuários **autenticados** façam **upload**

**Como criar:**

1. Clique em **"New Policy"** novamente
2. Preencha:

```
Policy name: authenticated_upload_property_images
Table: storage.objects
Operation: INSERT (marcar apenas essa)

WITH CHECK expression:
bucket_id = 'property-images' AND auth.role() = 'authenticated'

USING expression (pode deixar vazio ou igual ao WITH CHECK)
```

**SQL direto:**

```sql
CREATE POLICY "authenticated_upload_property_images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'property-images' 
  AND auth.role() = 'authenticated'
);
```

3. Clique em **"Save"**

---

### **5.4 Criar Policy 3: Owner Update (UPDATE)**

**O que faz:** Permite que o **dono da propriedade** atualize fotos (definir capa, ordem)

**SQL direto (recomendado, pois é mais complexo):**

1. Vá para **"SQL Editor"** no menu lateral esquerdo
2. Cole este SQL:

```sql
CREATE POLICY "owner_update_property_images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'property-images' 
  AND EXISTS (
    SELECT 1 FROM properties
    WHERE properties.id = (storage.foldername(name))[1]::uuid
    AND properties.user_id = auth.uid()
  )
);
```

3. Clique em **"Run"** ou **"Execute"**
4. Deve mostrar: **"Success"** ou **"Rows returned: 0"**

---

### **5.5 Criar Policy 4: Owner Delete (DELETE)**

**O que faz:** Permite que o **dono da propriedade** delete fotos

**SQL direto:**

1. No **SQL Editor**, cole:

```sql
CREATE POLICY "owner_delete_property_images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'property-images' 
  AND EXISTS (
    SELECT 1 FROM properties
    WHERE properties.id = (storage.foldername(name))[1]::uuid
    AND properties.user_id = auth.uid()
  )
);
```

2. Clique em **"Run"**
3. Deve mostrar sucesso

---

## ✅ PASSO 6: VERIFICAR CONFIGURAÇÃO

### **Checklist:**

Volte para **Storage** → **property-images** → **Policies**

Você deve ver **4 policies criadas:**

- ✅ `public_read_property_images` (SELECT)
- ✅ `authenticated_upload_property_images` (INSERT)
- ✅ `owner_update_property_images` (UPDATE)
- ✅ `owner_delete_property_images` (DELETE)

Se ver as 4, **PARABÉNS!** 🎉 Configuração completa!

---

## 🧪 PASSO 7: TESTE RÁPIDO (OPCIONAL)

### **Teste 1: Upload Manual**

1. Clique no bucket **"property-images"**
2. Clique em **"Upload file"** ou **"Upload"**
3. Selecione qualquer foto do seu computador
4. Clique em **"Upload"**
5. Se aparecer a foto na lista → ✅ Funcionou!

**Pode deletar essa foto de teste depois** (não precisa para nada)

---

## 🆘 TROUBLESHOOTING

### **Erro: "Bucket name already exists"**
✅ Ótimo! Bucket já existe. Pule para o Passo 5 (Policies)

### **Erro: "RLS policy prevents this action"**
❌ Policies não foram criadas ou estão erradas
✅ Revise o Passo 5, especialmente os SQLs

### **Não encontro "Policies" na interface**
✅ Use o **SQL Editor** diretamente:
1. Menu lateral → **SQL Editor**
2. Cole os 4 SQLs de policies (um de cada vez)
3. Execute cada um

### **Erro ao executar SQL: "relation does not exist"**
❌ Tabela `properties` não existe ainda
✅ Volte e aplique as migrations do DIA 1-2 primeiro

---

## 📞 PRÓXIMO PASSO

Após configurar tudo, **ME AVISE:**

- ✅ "Pronto! Bucket configurado!"
- ❌ "Deu erro em [qual passo]"

Eu te dou o próximo passo! 🚀

---

**Boa sorte! É mais fácil do que parece! 💪**

