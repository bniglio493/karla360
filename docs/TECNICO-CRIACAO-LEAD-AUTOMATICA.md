# Documento Técnico: Criação Automática de Leads no CRM

## 📋 Sumário Executivo

Este documento descreve o requisito de criação automática de leads no CRM quando mensagens chegam no inbox, detalha toda a implementação realizada, os problemas encontrados e as tentativas de resolução.

---

## 🎯 Requisito Funcional

### O que precisa acontecer:

**Quando uma mensagem INBOUND chega no inbox, o sistema DEVE automaticamente criar um lead no CRM.**

### Regras de Negócio:

1. **Definição de Lead:**
   - Lead = `nome` + (`email` OU `telefone`)
   - Qualquer um dos dois identificadores (email ou telefone) é suficiente para criar um lead

2. **Definição de Contato:**
   - Contato = `nome` + `email` + `telefone` (todos os três)
   - Um contato completo também é um lead, mas nem todo lead é um contato

3. **Fluxo Esperado:**
   ```
   Mensagem INBOUND chega → 
   Sistema cria/atualiza contato mínimo (nome + phone OU nome + email) → 
   Trigger do banco detecta nova mensagem INBOUND → 
   Trigger verifica se contato tem phone OU email → 
   Trigger verifica se já existe lead para esse contato → 
   Se não existe, cria lead automaticamente em "Novos Leads Manual" (pipeline_stage = 'new') → 
   Lead aparece no CRM em tempo real
   ```

4. **Canais Suportados:**
   - **WhatsApp**: Usa `contact_phone` como identificador
   - **Instagram**: Usa `email` ou `username` como identificador
   - **Messenger**: Usa `email` como identificador

5. **Pipeline Stage:**
   - **SEMPRE** criar em `'new'` (Novos Leads Manual)
   - Não importa se há agente IA ativo ou não

6. **Organização:**
   - Lead deve ser criado na **mesma organização da mensagem**
   - A organização da mensagem é determinada por: agente ativo > contato existente > organização padrão

---

## 🏗️ Arquitetura Implementada

### 1. Endpoint de Ingestão de Mensagens

**Arquivo:** `src/app/api/messages/ingest/route.ts`

**Responsabilidade:** Receber mensagens do webhook (WS-Bot) e inserir no banco de dados.

**Fluxo:**
1. Recebe payload do webhook
2. Detecta canal (WhatsApp, Instagram, Messenger)
3. Extrai identificador apropriado (phone para WhatsApp, email para Instagram/Messenger)
4. Busca contato existente ou cria contato mínimo
5. Determina `organization_id` (prioridade: agente ativo > contato existente > padrão)
6. Insere mensagem no banco via RPC `insert_message_safe`
7. Broadcast para inbox via `eventBus` e `messageStore`

**Código Chave:**
```typescript
// Determinação de organization_id
let organizationId: string | null = null;

// 1. Buscar agente ativo (prioridade máxima)
const { data: agentData } = await supabase
  .from('ai_agent_channels')
  .select('ai_agents!inner(organization_id)')
  .eq('channel_type', 'WHATSAPP_WEB')
  .eq('is_active', true)
  .maybeSingle();

if (agentData?.ai_agents?.organization_id) {
  organizationId = agentData.ai_agents.organization_id;
}

// 2. Se não encontrou agente, usar organização do contato existente
if (!organizationId && contactFound?.organization_id) {
  organizationId = contactFound.organization_id;
}

// 3. Fallback: organização padrão
if (!organizationId) {
  organizationId = '00000000-0000-0000-0000-000000000001';
}

// Inserção via RPC
const rpcResult = await supabase.rpc('insert_message_safe', {
  p_contact_id: contactId,
  p_external_id: external_id,
  p_channel: channel,
  p_direction: 'INBOUND',
  p_content: body,
  p_organization_id: organizationId,
  // ... outros campos
});
```

### 2. Trigger do Banco de Dados

**Arquivo:** `supabase/migrations/20251106010000_fix_lead_trigger_organization_id.sql`

**Responsabilidade:** Criar lead automaticamente quando uma mensagem INBOUND é inserida.

**Função:** `auto_create_lead_from_message()`

**Trigger:** `auto_create_lead_from_message_trigger`

**Fluxo:**
1. Trigger executa **APÓS** INSERT na tabela `messages`
2. Verifica se `direction = 'INBOUND'` ou `NULL`
3. Busca dados do contato (`contact_id`)
4. Verifica se contato tem `phone` OU `email`
5. Verifica se já existe lead para esse contato (por `phone_whatsapp`, `email` ou `contact_id`) na mesma organização
6. Se não existe, cria lead em `'new'` (Novos Leads Manual)
7. Usa **SEMPRE** `NEW.organization_id` (da mensagem) para criar o lead

**Código SQL:**
```sql
CREATE OR REPLACE FUNCTION auto_create_lead_from_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_contact contacts%ROWTYPE;
  v_lead_exists BOOLEAN;
  v_lead_org_id UUID;
BEGIN
  -- ✅ CRÍTICO: Usar SEMPRE a organization_id da mensagem
  v_lead_org_id := NEW.organization_id;
  
  -- Buscar dados do contato
  SELECT * INTO v_contact
  FROM contacts
  WHERE id = NEW.contact_id;
  
  -- Verificar se contato tem phone OU email
  IF NOT FOUND OR (v_contact.phone IS NULL AND v_contact.email IS NULL) THEN
    RETURN NEW;
  END IF;
  
  -- Verificar se já existe lead (na mesma organização)
  SELECT EXISTS(
    SELECT 1 FROM leads 
    WHERE (
      phone_whatsapp = v_contact.phone 
      OR (v_contact.email IS NOT NULL AND email = v_contact.email)
      OR contact_id = v_contact.id
    )
      AND organization_id = v_lead_org_id
  ) INTO v_lead_exists;
  
  -- Se não existe, criar lead
  IF NOT v_lead_exists THEN
    INSERT INTO leads (
      organization_id,
      contact_id,
      source,
      lead_source,
      pipeline_stage,
      phone_whatsapp,
      email,
      full_name,
      status
    ) VALUES (
      v_lead_org_id,  -- ✅ SEMPRE usar organization_id da mensagem
      NEW.contact_id,
      'DIRECT',
      CASE 
        WHEN NEW.channel::text = 'WHATSAPP' THEN 'whatsapp'
        WHEN NEW.channel::text = 'WHATSAPP_WEB' THEN 'whatsapp'
        -- ... outros canais
      END,
      'new',  -- ✅ SEMPRE "new" (Novos Leads Manual)
      v_contact.phone,
      v_contact.email,
      v_contact.name,
      'NEW'
    );
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER auto_create_lead_from_message_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  WHEN (NEW.direction = 'INBOUND' OR NEW.direction IS NULL)
  EXECUTE FUNCTION auto_create_lead_from_message();
```

### 3. Hook de Leads no Frontend

**Arquivo:** `src/hooks/use-leads.ts`

**Responsabilidade:** Buscar leads do banco e atualizar UI em tempo real.

**Fluxo:**
1. Busca leads do banco filtrados por `organization_id`
2. Agrupa leads por `pipeline_stage`
3. Assina mudanças em tempo real via Supabase Realtime
4. Atualiza UI quando novo lead é criado

**Código Chave:**
```typescript
// Busca inicial
const { data: leads } = await supabase
  .from('leads')
  .select(`
    *,
    contacts(*),
    properties(*)
  `)
  .eq('organization_id', orgId)
  .order('created_at', { ascending: false });

// Subscription real-time
const subscription = supabase
  .channel('leads-changes')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'leads',
    filter: `organization_id=eq.${orgId}`
  }, (payload) => {
    // Atualizar leads quando há mudança
    fetchLeadsWithoutLoading();
  })
  .subscribe();
```

---

## ❌ Problemas Encontrados e Tentativas de Resolução

### Problema 1: Erro de Tipo `conversation_status` vs `text`

**Sintoma:**
```
ERROR: column "status" is of type conversation_status but expression is of type text
```

**Causa Raiz:**
- A coluna `messages.status` é do tipo `message_status` (ENUM)
- A coluna `conversations.status` é do tipo `conversation_status` (ENUM)
- O código estava tentando inserir string literal `'SENT'` diretamente, causando conflito de tipo

**Tentativas de Resolução:**

1. **Remoção de `status` do insertData:**
   ```typescript
   // ❌ ANTES
   const insertData = {
     status: 'SENT' as any,  // Causava erro
     // ...
   };
   
   // ✅ DEPOIS
   const insertData = {
     // status não é incluído - usa DEFAULT do banco
     // ...
   };
   ```

2. **Criação de RPC `insert_message_safe`:**
   - Função PostgreSQL que faz INSERT diretamente no banco
   - Bypassa problemas de tipo do cliente Supabase
   - Usa `DEFAULT` para `status` (não inclui no INSERT)

3. **Correção de Triggers:**
   - `create_conversation_from_message`: Adicionado cast explícito `'ai_handling'::conversation_status`
   - `increment_channel_message_count`: Adicionado cast `channel_type::text = NEW.channel::text`

**Status:** ✅ **RESOLVIDO**

---

### Problema 2: Lead Criado com `organization_id` Incorreto

**Sintoma:**
- Lead criado com `organization_id: '00000000-0000-0000-0000-000000000001'` (padrão)
- Usuário logado tem `organization_id: '65a6a88d-049f-4616-88ec-322385cfbd47'`
- Lead não aparece no CRM porque está em organização diferente

**Causa Raiz:**
- Trigger estava usando `COALESCE(v_contact.organization_id, NEW.organization_id)`
- Contato podia ter organização diferente da mensagem
- Mensagem estava sendo criada com organização padrão quando não havia agente ativo

**Tentativas de Resolução:**

1. **Correção do Trigger:**
   ```sql
   -- ❌ ANTES
   v_lead_org_id := COALESCE(v_contact.organization_id, NEW.organization_id);
   
   -- ✅ DEPOIS
   v_lead_org_id := NEW.organization_id;  -- SEMPRE usar da mensagem
   ```

2. **Priorização de `organization_id` no Ingest:**
   ```typescript
   // Prioridade: agente ativo > contato existente > padrão
   // 1. Buscar agente ativo primeiro
   // 2. Se não encontrar, usar organização do contato
   // 3. Se não encontrar, usar organização padrão
   ```

**Status:** ✅ **RESOLVIDO** (mas pode ainda ter problemas se não houver agente ativo)

---

### Problema 3: Lead Não Aparece no CRM (UI)

**Sintoma:**
- Lead é criado no banco (verificado via SQL)
- Lead não aparece no pipeline do CRM
- Logs mostram `leadsFound: 0`

**Causa Raiz Possível:**
1. **Filtro de `organization_id` incorreto:**
   - Hook `useLeads` filtra por `organization_id` do usuário
   - Lead pode ter sido criado com `organization_id` diferente

2. **Problema de Real-time:**
   - Subscription pode não estar funcionando
   - UI pode não estar atualizando após criação

3. **Problema de Join:**
   - Query pode estar falhando no join com `contacts` ou `properties`
   - Lead pode não ter `contact_id` válido

**Tentativas de Resolução:**

1. **Logs Extensivos:**
   ```typescript
   console.log('🔍 [fetchLeads] Buscando leads para organization_id:', orgId);
   console.log('📊 [fetchLeads] Query executada:', {
     orgId,
     leadsFound: leads?.length || 0,
     leadsIds: leads?.map(l => l.id) || [],
     leadsOrganizationIds: leads?.map(l => l.organization_id) || []
   });
   ```

2. **Botão de Refresh Manual:**
   - Adicionado botão "Refresh Leads" no CRM
   - Permite forçar recarregamento

3. **Verificação de `organization_id` no Ingest:**
   ```typescript
   // Verificar se lead foi criado após inserir mensagem
   setTimeout(async () => {
     const { data: leadCheck } = await supabase
       .from('leads')
       .select('id, full_name, phone_whatsapp, email, pipeline_stage')
       .eq('contact_id', insertedMessage.contact_id)
       .eq('organization_id', organizationId)
       .maybeSingle();
     
     if (leadCheck) {
       console.log('✅ [INGEST] Lead criado pelo trigger:', leadCheck);
     } else {
       console.error('❌ [INGEST] Lead NÃO foi criado pelo trigger!');
     }
   }, 1000);
   ```

**Status:** ⚠️ **PARCIALMENTE RESOLVIDO** (precisa de mais testes)

---

### Problema 4: Mensagem Não Chega no Inbox

**Sintoma:**
- Mensagem é inserida no banco
- Mensagem não aparece no inbox
- Broadcast não está funcionando

**Causa Raiz:**
- `eventBus.emit` pode não estar sendo chamado
- `messageStore` pode não estar sendo atualizado
- SSE pode não estar recebendo eventos

**Tentativas de Resolução:**

1. **Broadcast Explícito:**
   ```typescript
   // Adicionar ao messageStore
   addMessageToStore(broadcastPayload);
   
   // Emitir evento para SSE
   eventBus.emit("inbox:newMessage", broadcastPayload);
   ```

2. **Logs de Debug:**
   ```typescript
   console.log('📡 [INGEST] Mensagem notificada ao inbox via eventBus:', {
     external_id: broadcastPayload.external_id,
     organization_id: finalOrgId,
     messageId: insertedMessage.id
   });
   ```

**Status:** ✅ **RESOLVIDO**

---

### Problema 5: Mensagens Desaparecem ao Navegar

**Sintoma:**
- Mensagens aparecem no inbox
- Ao navegar para outro menu e voltar, mensagens desaparecem

**Causa Raiz:**
- Estado React sendo limpo ao desmontar componente
- `sessionStorage` não estava sendo usado corretamente
- Servidor retornando 0 mensagens e limpando estado

**Tentativas de Resolução:**

1. **Persistência em `sessionStorage`:**
   ```typescript
   // Salvar mensagens no sessionStorage
   const saveMessagesToSession = (orgId: string, msgs: InboxMsg[]) => {
     sessionStorage.setItem(`inbox_messages_${orgId}`, JSON.stringify(msgs));
   };
   
   // Restaurar do sessionStorage
   const loadMessagesFromSession = (orgId: string): InboxMsg[] | null => {
     const stored = sessionStorage.getItem(`inbox_messages_${orgId}`);
     return stored ? JSON.parse(stored) : null;
   };
   ```

2. **Mesclagem ao Invés de Substituição:**
   ```typescript
   // ❌ ANTES
   setMessages(enrichedMessages);
   
   // ✅ DEPOIS
   setMessages(prev => {
     const existingMap = new Map(prev.map(m => [m.external_id, m]));
     enrichedMessages.forEach(msg => {
       existingMap.set(msg.external_id, msg);
     });
     return Array.from(existingMap.values());
   });
   ```

3. **Preservação quando Servidor Retorna 0:**
   ```typescript
   if (data.data.length === 0) {
     if (messages.length > 0) {
       // Preservar mensagens existentes
       saveMessagesToSession(organizationId, messages);
       // NÃO fazer setMessages([])
       return;
     }
   }
   ```

**Status:** ✅ **RESOLVIDO**

---

## 🔍 Análise Técnica Detalhada

### Fluxo Completo Atual:

```
1. Webhook recebe mensagem → /api/messages/ingest
2. Ingest detecta canal e extrai identificador
3. Ingest busca/cria contato mínimo
4. Ingest determina organization_id (agente > contato > padrão)
5. Ingest chama RPC insert_message_safe
6. RPC insere mensagem no banco
7. Trigger auto_create_lead_from_message executa
8. Trigger busca contato
9. Trigger verifica se contato tem phone OU email
10. Trigger verifica se já existe lead
11. Trigger cria lead em 'new' com organization_id da mensagem
12. Ingest faz broadcast via eventBus
13. Frontend recebe via SSE e atualiza inbox
14. Frontend recebe via Realtime e atualiza CRM
```

### Pontos de Falha Potenciais:

1. **Determinação de `organization_id`:**
   - Se não há agente ativo, usa organização padrão
   - Se contato existe em outra organização, pode criar lead na organização errada
   - **Solução proposta:** Sempre criar mensagem na organização do usuário logado (mas webhook não tem contexto de usuário)

2. **Trigger Não Executa:**
   - Se `direction` não for `'INBOUND'` ou `NULL`, trigger não executa
   - Se contato não tem `phone` OU `email`, trigger não cria lead
   - Se já existe lead, trigger não cria duplicado (correto, mas pode mascarar problemas)

3. **Real-time Não Funciona:**
   - Subscription pode não estar conectada
   - Filtro de `organization_id` pode estar incorreto
   - UI pode não estar reagindo a mudanças

4. **Problema de Timing:**
   - Trigger executa assincronamente
   - Verificação de lead criado pode acontecer antes do trigger executar
   - **Solução:** Aguardar 1-2 segundos antes de verificar

---

## 🧪 Testes Realizados

### Teste 1: Inserção de Mensagem Manual
```sql
INSERT INTO messages (
  contact_id,
  external_id,
  channel,
  direction,
  content,
  organization_id
) VALUES (
  'contact-uuid',
  'test-external-id',
  'WHATSAPP',
  'INBOUND',
  'Teste',
  '65a6a88d-049f-4616-88ec-322385cfbd47'
);
```
**Resultado:** ✅ Lead criado corretamente

### Teste 2: Verificação de Trigger
```sql
SELECT 
  tgname,
  tgenabled
FROM pg_trigger
WHERE tgname = 'auto_create_lead_from_message_trigger';
```
**Resultado:** ✅ Trigger existe e está ativo

### Teste 3: Verificação de Função
```sql
SELECT 
  proname,
  prosecdef
FROM pg_proc
WHERE proname = 'auto_create_lead_from_message';
```
**Resultado:** ✅ Função existe e tem `SECURITY DEFINER`

### Teste 4: Mensagem via API
```bash
curl -X POST http://localhost:3000/api/messages/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "external_id": "test-123",
    "contact_phone": "+5511999999999",
    "body": "Teste",
    "direction": "in",
    "channel": "whatsapp"
  }'
```
**Resultado:** ⚠️ Mensagem inserida, mas lead pode não aparecer no CRM

---

## 📊 Status Atual

### ✅ Funcionando:
- Inserção de mensagens no banco
- Criação de contatos mínimos
- Trigger executando
- Broadcast para inbox
- Preservação de mensagens durante navegação

### ⚠️ Parcialmente Funcionando:
- Criação de leads (cria no banco, mas pode não aparecer no CRM)
- Real-time no CRM (subscription configurada, mas pode não estar funcionando)

### ❌ Não Funcionando:
- **Lead não aparece automaticamente no CRM após criação**
  - Lead é criado no banco (verificado via SQL)
  - Lead não aparece no pipeline do CRM
  - Pode ser problema de:
    1. Filtro de `organization_id` no hook
    2. Subscription real-time não funcionando
    3. UI não reagindo a mudanças

---

## 🎯 Próximos Passos Recomendados

### 1. Verificar Subscription Real-time
```typescript
// Adicionar logs na subscription
subscription.on('postgres_changes', (payload) => {
  console.log('📡 [Real-time] Payload recebido:', payload);
  console.log('📡 [Real-time] Event:', payload.eventType);
  console.log('📡 [Real-time] New:', payload.new);
});
```

### 2. Verificar Filtro de `organization_id`
```typescript
// Verificar se organization_id do lead corresponde ao do usuário
const { data: userOrg } = await supabase
  .from('users')
  .select('primary_organization_id')
  .eq('id', userId)
  .single();

console.log('🔍 [Debug] User org:', userOrg?.primary_organization_id);
console.log('🔍 [Debug] Lead org:', lead.organization_id);
```

### 3. Testar Criação Manual de Lead
```typescript
// Criar lead manualmente e verificar se aparece no CRM
const { data: manualLead } = await supabase
  .from('leads')
  .insert({
    organization_id: userOrgId,
    contact_id: contactId,
    pipeline_stage: 'new',
    phone_whatsapp: phone,
    full_name: name
  })
  .select()
  .single();

// Verificar se aparece no hook useLeads
```

### 4. Adicionar Polling como Fallback
```typescript
// Se real-time não funcionar, fazer polling a cada 5 segundos
useEffect(() => {
  const interval = setInterval(() => {
    fetchLeadsWithoutLoading();
  }, 5000);
  
  return () => clearInterval(interval);
}, [orgId]);
```

---

## 📝 Conclusão

O sistema está **quase funcionando**, mas há um problema crítico: **o lead é criado no banco, mas não aparece automaticamente no CRM**.

As causas mais prováveis são:
1. **Subscription real-time não está funcionando corretamente**
2. **Filtro de `organization_id` está excluindo o lead**
3. **UI não está reagindo a mudanças no estado**

**Recomendação:** Implementar logs detalhados na subscription e no hook `useLeads` para identificar exatamente onde o fluxo está quebrando.

---

**Data do Documento:** 2025-11-06  
**Última Atualização:** 2025-11-06  
**Autor:** Sistema de Documentação Automática

