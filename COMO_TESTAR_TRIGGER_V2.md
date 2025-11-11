# 🧪 Como Testar o Trigger V2

## ✅ Status Atual

O Trigger V2 foi criado e aplicado. Agora você precisa testar se está funcionando.

## 📋 Passo a Passo para Testar

### 1️⃣ Verificar se o Trigger está Ativo

Execute no terminal:
```bash
curl -X POST http://localhost:3000/api/admin/apply-migration-direct
```

Você deve ver:
```json
{
  "success": true,
  "message": "✅ Trigger V2 aplicado com sucesso!",
  "function": {
    "exists": true,
    "hasSecurityDefiner": true
  },
  "trigger": {
    "exists": true,
    "enabled": "O",
    "hasWhen": false
  }
}
```

### 2️⃣ Enviar uma Mensagem de Teste

**Opção A: Via WhatsApp Real (Recomendado)**
1. Abra o WhatsApp no seu celular
2. Envie uma mensagem para o número conectado ao WS-Bot
3. Aguarde alguns segundos

**Opção B: Via API de Teste**
```bash
curl -X POST http://localhost:3000/api/admin/test-trigger-direct-sql
```

### 3️⃣ Verificar se o Lead foi Criado

**No CRM:**
1. Acesse: `http://localhost:3000/dashboard/corretor/crm`
2. Verifique se aparece um novo lead na etapa "new" ou "new_ai"
3. O lead deve ter:
   - Nome do contato
   - Telefone WhatsApp
   - Pipeline stage: "new" ou "new_ai" (se houver agente ativo)

**No Banco de Dados (opcional):**
```sql
-- Verificar leads criados recentemente
SELECT id, full_name, phone_whatsapp, pipeline_stage, created_at
FROM leads
ORDER BY created_at DESC
LIMIT 5;
```

### 4️⃣ Verificar Logs do Trigger

**No terminal do Next.js**, você deve ver:
```
✅ [INGEST] Mensagem inserida com sucesso
⏳ [INGEST] Aguardando trigger executar...
```

**Nos logs do PostgreSQL/Supabase**, você deve ver:
```
[LEAD_TRIGGER_V2] ✅ Iniciado para message_id=... direction=INBOUND channel=WHATSAPP
[LEAD_TRIGGER_V2] ✅ Contato encontrado: id=... name=... phone=... email=...
[LEAD_TRIGGER_V2] ✅ Organization_id: ...
[LEAD_TRIGGER_V2] ✅ Pipeline stage: new (agent_active: false)
[LEAD_TRIGGER_V2] ✅ Lead source: whatsapp (channel: WHATSAPP)
[LEAD_TRIGGER_V2] ✅✅✅ Lead criado com SUCESSO! contact_id=... phone=... pipeline_stage=new
```

## 🔍 Troubleshooting

### Se o lead NÃO for criado:

1. **Verificar se o trigger está ativo:**
   ```bash
   curl http://localhost:3000/api/admin/check-lead-trigger
   ```

2. **Verificar logs do PostgreSQL:**
   - Procure por mensagens `[LEAD_TRIGGER_V2]`
   - Se não aparecer nada, o trigger não está executando
   - Se aparecer erro, veja a mensagem de erro

3. **Verificar se a mensagem foi inserida:**
   ```sql
   SELECT id, direction, channel, contact_id, created_at
   FROM messages
   ORDER BY created_at DESC
   LIMIT 5;
   ```

4. **Verificar se o contato existe:**
   ```sql
   SELECT id, name, phone, email, organization_id
   FROM contacts
   ORDER BY created_at DESC
   LIMIT 5;
   ```

## ✅ Checklist de Validação

- [ ] Trigger V2 está aplicado e ativo
- [ ] Mensagem foi inserida na tabela `messages`
- [ ] Contato existe na tabela `contacts`
- [ ] Lead foi criado na tabela `leads`
- [ ] Lead aparece no CRM
- [ ] Logs do trigger mostram sucesso

## 📞 Se ainda não funcionar

1. Compartilhe os logs do terminal do Next.js
2. Compartilhe os logs do PostgreSQL (se tiver acesso)
3. Verifique se há erros no console do navegador
4. Execute o teste direto: `curl -X POST http://localhost:3000/api/admin/test-trigger-direct-sql`

---

**Última atualização:** 2025-11-05
**Status:** ✅ Trigger V2 criado e pronto para teste




