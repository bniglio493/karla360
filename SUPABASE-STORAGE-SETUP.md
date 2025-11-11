# 🗂️ CONFIGURAÇÃO DO SUPABASE STORAGE - Property Images

## 📌 OBJETIVO

Criar um bucket no Supabase Storage para armazenar fotos das propriedades.

---

## 🚀 PASSO A PASSO

### **1. Acessar Supabase Studio**

```
http://localhost:54323
```

OU se estiver usando Supabase Cloud:
```
https://supabase.com/dashboard/project/[seu-projeto-id]
```

---

### **2. Navegar para Storage**

1. No menu lateral esquerdo, clique em **"Storage"**
2. Você verá a lista de buckets existentes (se houver)

---

### **3. Criar Novo Bucket**

1. Clique no botão **"New bucket"** (ou "+ Create bucket")

2. Preencha os dados:
   ```
   Nome: property-images
   Public: ✅ SIM (checked)
   ```

3. Clique em **"Create bucket"**

---

### **4. Configurar Políticas de Acesso (RLS)**

Após criar o bucket, vamos configurar as políticas de segurança:

#### **4.1 Acessar Policies**

1. Clique no bucket **"property-images"**
2. Clique na aba **"Policies"** no topo
3. Clique em **"New Policy"**

---

#### **4.2 Criar Policy: SELECT (Public Read)**

**Nome:** `Public read for property images`

**Operação:** `SELECT`

**Policy Definition:**
```sql
true
```

**Explicação:** Permite que qualquer pessoa veja as imagens (necessário para portais públicos)

---

#### **4.3 Criar Policy: INSERT (Authenticated Users)**

**Nome:** `Authenticated users can upload`

**Operação:** `INSERT`

**Policy Definition:**
```sql
auth.role() = 'authenticated'
```

**Explicação:** Apenas usuários autenticados podem fazer upload

---

#### **4.4 Criar Policy: UPDATE (Property Owner)**

**Nome:** `Property owners can update images`

**Operação:** `UPDATE`

**Policy Definition:**
```sql
EXISTS (
  SELECT 1 FROM properties
  WHERE properties.id = (storage.foldername(name))[1]::uuid
  AND properties.user_id = auth.uid()
)
```

**Explicação:** Apenas o dono da propriedade pode atualizar imagens

---

#### **4.5 Criar Policy: DELETE (Property Owner)**

**Nome:** `Property owners can delete images`

**Operação:** `DELETE`

**Policy Definition:**
```sql
EXISTS (
  SELECT 1 FROM properties
  WHERE properties.id = (storage.foldername(name))[1]::uuid
  AND properties.user_id = auth.uid()
)
```

**Explicação:** Apenas o dono da propriedade pode deletar imagens

---

## 📁 ESTRUTURA DE PASTAS NO BUCKET

As imagens serão organizadas assim:

```
property-images/
  ├── {property_id}/
  │   ├── {uuid}_1.jpg
  │   ├── {uuid}_2.jpg
  │   ├── {uuid}_3.jpg
  │   └── ...
  ├── {another_property_id}/
  │   ├── {uuid}_1.jpg
  │   └── ...
```

**Padrão do nome do arquivo:**
- Formato: `{property_id}/{random_uuid}_{timestamp}.{ext}`
- Exemplo: `550e8400-e29b-41d4-a716-446655440000/a1b2c3d4_1698765432.jpg`

---

## 🔧 CONFIGURAÇÕES ADICIONAIS (OPCIONAL)

### **Limites de Tamanho**

No Supabase Dashboard > Project Settings > Storage:

- **Máximo por arquivo:** 50 MB (padrão)
- **Recomendado para imóveis:** 10 MB

### **Formatos Aceitos**

O sistema aceitará:
- ✅ `.jpg` / `.jpeg`
- ✅ `.png`
- ✅ `.webp`
- ✅ `.heic` (iPhone)

---

## ✅ VERIFICAÇÃO

Após configurar, verifique:

1. ✅ Bucket `property-images` existe
2. ✅ Bucket está marcado como **Public**
3. ✅ 4 Policies foram criadas (SELECT, INSERT, UPDATE, DELETE)

---

## 🧪 TESTE MANUAL (OPCIONAL)

Você pode testar o upload manualmente:

1. Clique no bucket `property-images`
2. Clique em **"Upload file"**
3. Selecione uma imagem de teste
4. A imagem deve aparecer na lista

---

## 🆘 TROUBLESHOOTING

### **Erro: "Bucket already exists"**
✅ OK! Bucket já foi criado anteriormente.

### **Erro: "RLS policy prevents access"**
❌ Revise as policies na aba "Policies" do bucket.

### **Imagens não aparecem (404)**
❌ Verifique se o bucket está marcado como **Public**.

---

## 📞 PRÓXIMO PASSO

Após configurar o bucket:

1. ✅ Confirme que o bucket foi criado
2. ✅ Confirme que as policies foram criadas
3. ✅ Me avise que está pronto
4. 🚀 Eu prossigo com a implementação das APIs

---

**⏰ Tempo estimado:** 5-10 minutos

**📍 Quando estiver pronto, me avise!**

