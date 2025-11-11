# 🪣 Criar Bucket Messages no Supabase

**IMPORTANTE:** Este bucket precisa ser criado MANUALMENTE no Supabase Dashboard.

## 📍 PASSO A PASSO

### 1. Acessar Supabase Studio (Local ou Cloud)

**Local:**
```
http://localhost:54323
```

**Cloud:**
```
https://supabase.com/dashboard/project/[seu-projeto]
```

### 2. Navegar para Storage

1. No menu lateral esquerdo, clique em **"Storage"**
2. Você verá a lista de buckets existentes

### 3. Criar Bucket

1. Clique em **"New bucket"** (ou botão "+")
2. Preencha o formulário:

```
┌─────────────────────────────────────────┐
│  Create a new bucket                    │
├─────────────────────────────────────────┤
│                                         │
│  Name: messages                         │  ← EXATAMENTE ISSO
│                                         │
│  Public bucket: ☑                       │  ← MARCAR!
│                                         │
│  File size limit: 50MB (deixar padrão)  │
│                                         │
│  Allowed MIME types: (deixar em branco) │
│                                         │
│  [Cancel]  [Create bucket]              │
└─────────────────────────────────────────┘
```

3. Clique em **"Create bucket"**

### 4. Configurar RLS Policies (Opcional mas Recomendado)

Após criar o bucket:

1. Clique no bucket **"messages"**
2. Vá para a aba **"Policies"**
3. Clique em **"New Policy"**

#### Policy 1: Allow Public Read

```
Policy name: Public read messages media

Policy definition:
true

Operation: SELECT
Target roles: anon, authenticated
```

#### Policy 2: Allow Authenticated Upload

```
Policy name: Authenticated can upload messages media

Policy definition:
(auth.role() = 'authenticated')

Operation: INSERT
Target roles: authenticated
```

### 5. Verificar

Após criar, você deve ver:

```
Storage
  ├── messages  ← Seu bucket novo! 🎉
  └── (outros buckets se existirem)
```

---

## ✅ CONFIRMAR CRIAÇÃO

Execute este comando no terminal para testar:

```bash
# Se estiver usando Supabase local
curl http://localhost:54321/storage/v1/bucket/messages \
  -H "apikey: $(grep SUPABASE_SERVICE_ROLE_KEY .env | cut -d '=' -f2)"

# Resposta esperada:
# {"name":"messages","id":"messages","public":true,...}
```

---

## 🔧 TROUBLESHOOTING

### "Bucket already exists"
✅ OK! Bucket já foi criado anteriormente.

### "Permission denied"
❌ Verifique as RLS policies na aba "Policies" do bucket.

### "Cannot find bucket"
❌ Verifique que o nome está exatamente: `messages` (sem aspas, tudo minúsculo)

---

Após completar estes passos, notifique-me que o bucket foi criado.

