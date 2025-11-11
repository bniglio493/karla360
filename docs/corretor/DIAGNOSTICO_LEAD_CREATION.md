# 🔍 DIAGNÓSTICO: Criação Automática de Leads do Inbox

**Data:** 03/11/2025  
**Problema:** Leads não estão sendo criados automaticamente quando mensagens chegam no inbox  
**Status:** 🔴 INVESTIGANDO

---

## ✅ CONFIRMAÇÕES

1. **Migration de Agendamentos (`20251103_expand_tasks_for_meetings.sql`)**:
   - ✅ NÃO altera tabela `leads`
   - ✅ NÃO altera tabela `messages`
   - ✅ NÃO mexe em triggers
   - ✅ Apenas adiciona colunas em `tasks`
   - **Status:** Não aplicada ainda (db reset falhou)

2. **Mudanças no Código (`use-leads.ts`)**:
   - ✅ Apenas adiciona validação ao mover para "meeting"
   - ✅ NÃO afeta criação automática de leads
   - ✅ Criação automática é via TRIGGER no banco, não via código

3. **Trigger Principal**:
   - ✅ Deve estar em: `auto_create_lead_from_message_trigger`
   - ✅ Função: `auto_create_lead_from_message()`
   - ✅ Migration: `20250128_verify_fix_lead_creation_trigger.sql`

---

## 🔍 O QUE VERIFICAR

### **1. Verificar se o trigger está ativo**
```sql
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_timing
FROM information_schema.triggers 
WHERE trigger_name = 'auto_create_lead_from_message_trigger';
```

### **2. Verificar se a função existe**
```sql
SELECT proname 
FROM pg_proc 
WHERE proname = 'auto_create_lead_from_message';
```

### **3. Verificar últimas mensagens vs leads**
```sql
SELECT 
  m.id AS message_id,
  m.contact_id,
  m.created_at,
  CASE WHEN l.id IS NOT NULL THEN 'TEM LEAD' ELSE 'SEM LEAD' END AS status
FROM messages m
LEFT JOIN leads l ON l.contact_id = m.contact_id
WHERE m.created_at > NOW() - INTERVAL '1 hour'
AND (m.direction = 'INBOUND' OR m.direction IS NULL)
ORDER BY m.created_at DESC;
```

### **4. Verificar logs do banco**
- Verificar se há erros silenciosos no trigger
- Verificar se há NOTICE/WARNING do trigger

---

## ⚠️ POSSÍVEIS CAUSAS

1. **Trigger desabilitado ou não existe**
   - Pode ter sido desabilitado acidentalmente
   - Migration pode não ter sido aplicada

2. **Função com erro**
   - Erro na função que está sendo silenciado
   - Exception sendo capturado mas não logado

3. **RLS (Row Level Security) bloqueando**
   - Trigger pode não ter permissão para criar leads
   - Problema de contexto de segurança

4. **Banco resetado**
   - Se o banco foi resetado, o trigger pode não ter sido recriado
   - Migrations podem não ter sido aplicadas

---

## 📋 ANÁLISE COMPLETA

### **Commit que funcionava: `129b4d1`**
- ✅ "fix: Corrigir trigger de leads e real-time no CRM"
- ✅ "Inbox pronto para deploy ✅"
- ✅ Data: 03/11/2025 14:46

### **Comparação com estado atual:**
1. ✅ Migration `20250128_verify_fix_lead_creation_trigger.sql` **NÃO mudou** desde o commit que funcionava
2. ✅ Nenhuma migration nova foi criada que mexe no trigger (exceto `20251103_verify_lead_creation_trigger.sql` que EU criei, mas não foi aplicada)
3. ✅ Código (`use-leads.ts`) não afeta criação automática (apenas validação ao mover para "meeting")
4. ✅ Migration de agendamentos (`20251103_expand_tasks_for_meetings.sql`) não mexe em leads/messages/triggers

### **Conclusão:**
- ❌ **Nenhuma mudança no código ou migrations que deveria quebrar o trigger**
- ⚠️ **Problema provavelmente está no banco de dados:**
  - Trigger pode não estar ativo
  - Migration pode não ter sido aplicada
  - Banco pode ter sido resetado e trigger não recriado
  - Erro silencioso na função

---

## 📋 PRÓXIMOS PASSOS (SEM FAZER MUDANÇAS)

### **1. Executar diagnóstico no banco:**
```sql
-- Copiar conteúdo de /tmp/diagnostico_trigger.sql
-- Executar no Supabase local
```

### **2. Verificar se trigger está ativo:**
```sql
SELECT * FROM information_schema.triggers 
WHERE trigger_name = 'auto_create_lead_from_message_trigger';
```

### **3. Verificar se função existe:**
```sql
SELECT proname FROM pg_proc 
WHERE proname = 'auto_create_lead_from_message';
```

### **4. Verificar logs:**
- Verificar se há erros no console do Supabase
- Verificar se há NOTICE/WARNING do trigger

---

## 🔧 SOLUÇÃO PROVÁVEL

**Se o trigger não estiver ativo:**
1. Aplicar migration `20250128_verify_fix_lead_creation_trigger.sql` novamente
2. Ou aplicar migration `20251103_verify_lead_creation_trigger.sql` (que recria o trigger)

**Se o trigger estiver ativo mas não funcionando:**
1. Verificar logs de erro
2. Testar função manualmente
3. Verificar RLS policies

---

**Status:** ✅ Diagnóstico completo - Nenhuma mudança no código que deveria quebrar. Problema está no estado do banco de dados.

---

## ✅ RESULTADO DO DIAGNÓSTICO EXECUTADO

**Data:** 03/11/2025  
**Script executado:** `scripts/diagnostico-trigger-completo.js`

### **Resultados:**

1. **Leads criados (últimas 24 horas):** 0
2. **Mensagens recebidas (últimas 24 horas):** 0
3. **Contatos criados (últimas 24 horas):** 0
4. **Total no banco:**
   - Leads: 0
   - Mensagens: 0
   - Contatos: 0

### **Conclusão:**

⚠️ **O banco de dados está completamente vazio!**

Isso explica porque não há leads sendo criados:
- Não há mensagens chegando (não há atividade)
- Não há contatos no sistema
- O banco provavelmente foi resetado após o commit

### **Próximos Passos:**

1. ✅ **Verificar se o trigger está instalado** (mesmo com banco vazio):
   - Abrir Supabase Studio
   - Executar: `SELECT * FROM information_schema.triggers WHERE trigger_name = 'auto_create_lead_from_message_trigger';`

2. ✅ **Se o trigger não existir:**
   - Aplicar migration `20250128_verify_fix_lead_creation_trigger.sql`

3. ✅ **Testar criação de lead:**
   - Enviar uma mensagem pelo WhatsApp
   - Verificar se o lead é criado automaticamente

---

## 🔍 PROBLEMA IDENTIFICADO

**Data:** 03/11/2025  
**Status:** ✅ DIAGNÓSTICO COMPLETO

### **Situação Atual:**
1. ✅ Migration `20250128_verify_fix_lead_creation_trigger.sql` existe e está listada como aplicada
2. ✅ Contato existe no banco: "Bruno Angelo Niglio" (phone: 554899000858)
3. ❌ Lead NÃO existe para esse contato
4. ❌ Mensagens: 0 (não há mensagens no banco)

### **Regra do Trigger (do commit 129b4d1):**
- **CONTATO** pode existir sem ser LEAD
- **LEAD** é criado automaticamente quando uma **MENSAGEM INBOUND** chega
- O trigger verifica se já existe lead (por `phone_whatsapp`, `email` OU `contact_id`)
- Se não existe, cria o lead automaticamente

### **Problema Identificado:**
⚠️ **O trigger só cria lead quando uma MENSAGEM é inserida no banco.**

Como não há mensagens (0 mensagens), o trigger nunca foi disparado. Quando o usuário enviar uma nova mensagem, o trigger DEVERIA criar o lead automaticamente.

### **Possíveis Causas:**
1. ⚠️ Trigger não está instalado corretamente (mesmo que migration esteja listada)
2. ⚠️ Trigger está instalado mas tem erro silencioso
3. ⚠️ RLS está bloqueando a criação do lead pelo trigger

### **Solução:**
1. **Reaplicar a migration** `20250128_verify_fix_lead_creation_trigger.sql` para garantir que o trigger está instalado
2. **Testar enviando uma mensagem** pelo WhatsApp
3. **Verificar se o lead é criado** automaticamente

**NOTA:** A migration é idempotente (usa `CREATE OR REPLACE` e `DROP TRIGGER IF EXISTS`), então pode ser reaplicada sem problemas.

