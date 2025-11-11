# 🔍 ANÁLISE COMPLETA: Trigger de Criação de Leads

## 📋 Situação Atual

### Schema das Tabelas

#### `messages`
- `id` UUID PRIMARY KEY
- `organization_id` UUID NOT NULL (FK → organizations)
- `contact_id` UUID NOT NULL (FK → contacts)
- `channel` message_channel ENUM ('WHATSAPP', 'INSTAGRAM', 'MESSENGER', 'EMAIL', 'SMS')
- `direction` message_direction ENUM ('INBOUND', 'OUTBOUND')
- `content` TEXT NOT NULL
- `agent_id` UUID (FK → ai_agents) - **Adicionado posteriormente**
- `created_by` UUID (FK → users)
- `updated_by` UUID NOT NULL
- `created_at` TIMESTAMP
- `external_id` TEXT
- `thread_id` TEXT

#### `contacts`
- `id` UUID PRIMARY KEY
- `organization_id` UUID NOT NULL (FK → organizations)
- `name` TEXT NOT NULL
- `phone` TEXT
- `email` TEXT
- `created_by` UUID NOT NULL
- `updated_by` UUID NOT NULL

#### `leads`
- `id` UUID PRIMARY KEY
- `organization_id` UUID NOT NULL (FK → organizations)
- `contact_id` UUID NOT NULL (FK → contacts)
- `source` TEXT NOT NULL
- `lead_source` VARCHAR(100) - **Adicionado posteriormente**
- `pipeline_stage` VARCHAR(50) DEFAULT 'new' - **Adicionado posteriormente**
- `phone_whatsapp` VARCHAR(20) - **Adicionado posteriormente**
- `email` VARCHAR(255) - **Adicionado posteriormente**
- `full_name` VARCHAR(255) - **Adicionado posteriormente**
- `status` lead_status ENUM ('NEW', 'QUALIFIED', 'NEGOTIATION', 'WON', 'LOST')
- `created_by` UUID NOT NULL
- `updated_by` UUID NOT NULL

### Triggers Existentes

1. **`auto_create_lead_from_message_trigger`**
   - Tipo: AFTER INSERT ON messages
   - Função: `auto_create_lead_from_message()`
   - Problema: Condição WHEN pode falhar com ENUMs
   - Status: ❌ Não está funcionando

2. **`trigger_create_conversation_from_message`**
   - Tipo: AFTER INSERT ON messages
   - Função: `create_conversation_from_message()`
   - Problema: Comparação de ENUMs diferentes (channel_type vs message_channel)
   - Status: ⚠️ Corrigido recentemente

3. **`audit_messages`**
   - Tipo: AFTER INSERT OR UPDATE OR DELETE ON messages
   - Função: `create_audit_log()`
   - Status: ✅ Funcionando

### RLS (Row Level Security)

#### Políticas no `messages`:
- Provavelmente há políticas que permitem INSERT apenas para usuários autenticados
- O trigger precisa de `SECURITY DEFINER` para bypass RLS

#### Políticas no `leads`:
- Provavelmente há políticas que bloqueiam INSERT direto
- O trigger precisa de `SECURITY DEFINER` para criar leads

### Fluxo Atual

1. WS-Bot recebe mensagem WhatsApp
2. WS-Bot chama `/api/messages/ingest`
3. API cria/atualiza `contact` na tabela `contacts`
4. API insere mensagem na tabela `messages`
5. **PROBLEMA**: Trigger `auto_create_lead_from_message` deveria executar mas não está funcionando
6. Lead NÃO é criado automaticamente

## 🐛 Problemas Identificados

### 1. **Trigger não está executando**
- Mesmo com `SECURITY DEFINER`, o trigger não cria o lead
- Possíveis causas:
  - Condição WHEN falhando (comparação de ENUM)
  - RLS bloqueando mesmo com SECURITY DEFINER
  - Erro silencioso na função
  - Trigger desabilitado ou não existe

### 2. **Múltiplas tentativas de correção**
- Muitas mudanças incrementais
- Código fragmentado em vários arquivos
- Difícil rastrear qual versão está ativa

### 3. **Inconsistência de schema**
- Campos adicionados em migrations diferentes
- Alguns campos podem não existir em todas as instalações
- Falta validação de schema antes de criar lead

### 4. **Falta de logs**
- Não há visibilidade se o trigger está executando
- Erros são silenciosos (RAISE WARNING não aparece facilmente)

## 💡 Proposta de Solução: Trigger Novo do Zero

### Princípios

1. **Simplicidade**: Trigger único, bem documentado, fácil de entender
2. **Robustez**: Tratamento de erros adequado, logs claros
3. **Validação**: Verificar schema antes de executar
4. **Testabilidade**: Fácil de testar e debugar
5. **Manutenibilidade**: Código limpo, sem fragmentação

### Estrutura Proposta

```sql
-- 1. Remover trigger antigo completamente
DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;
DROP FUNCTION IF EXISTS auto_create_lead_from_message();

-- 2. Criar função nova, limpa e robusta
CREATE OR REPLACE FUNCTION auto_create_lead_from_message_v2()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_contact RECORD;
  v_lead_exists BOOLEAN;
  v_agent_is_active BOOLEAN := false;
  v_pipeline_stage TEXT;
  v_lead_source TEXT;
  v_organization_id UUID;
  v_created_by UUID;
  v_updated_by UUID;
BEGIN
  -- Log início
  RAISE NOTICE '[LEAD_TRIGGER_V2] Iniciado para message_id=% direction=%', NEW.id, NEW.direction;
  
  -- 1. VALIDAÇÃO: Só processar mensagens INBOUND
  IF NEW.direction IS NULL OR NEW.direction::text != 'INBOUND' THEN
    RAISE NOTICE '[LEAD_TRIGGER_V2] Ignorado - direction não é INBOUND: %', NEW.direction;
    RETURN NEW;
  END IF;
  
  -- 2. BUSCAR CONTATO
  BEGIN
    SELECT 
      id, name, phone, email, organization_id, created_by, updated_by
    INTO v_contact
    FROM contacts
    WHERE id = NEW.contact_id;
    
    IF NOT FOUND THEN
      RAISE WARNING '[LEAD_TRIGGER_V2] Contato não encontrado: contact_id=%', NEW.contact_id;
      RETURN NEW;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '[LEAD_TRIGGER_V2] Erro ao buscar contato: %', SQLERRM;
    RETURN NEW;
  END;
  
  -- 3. VALIDAÇÃO: Contato precisa ter phone ou email
  IF (v_contact.phone IS NULL OR v_contact.phone = '') 
     AND (v_contact.email IS NULL OR v_contact.email = '') THEN
    RAISE WARNING '[LEAD_TRIGGER_V2] Contato sem phone e sem email, não criando lead';
    RETURN NEW;
  END IF;
  
  -- 4. DETERMINAR organization_id
  v_organization_id := COALESCE(v_contact.organization_id, NEW.organization_id);
  
  -- 5. VERIFICAR SE AGENTE ESTÁ ATIVO
  IF NEW.agent_id IS NOT NULL THEN
    BEGIN
      SELECT COALESCE(is_active, false) INTO v_agent_is_active
      FROM ai_agents
      WHERE id = NEW.agent_id;
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING '[LEAD_TRIGGER_V2] Erro ao verificar agente: %', SQLERRM;
    END;
  END IF;
  
  -- 6. DETERMINAR pipeline_stage
  IF v_agent_is_active AND NEW.agent_id IS NOT NULL THEN
    v_pipeline_stage := 'new_ai';
  ELSE
    v_pipeline_stage := 'new';
  END IF;
  
  -- 7. DETERMINAR lead_source baseado no channel
  v_lead_source := CASE 
    WHEN NEW.channel::text = 'WHATSAPP' THEN 'whatsapp'
    WHEN NEW.channel::text = 'INSTAGRAM' THEN 'instagram'
    WHEN NEW.channel::text = 'MESSENGER' THEN 'messenger'
    WHEN NEW.channel::text = 'EMAIL' THEN 'email'
    WHEN NEW.channel::text = 'SMS' THEN 'sms'
    ELSE 'inbox'
  END;
  
  -- 8. VERIFICAR SE LEAD JÁ EXISTE
  SELECT EXISTS(
    SELECT 1
    FROM leads
    WHERE (
      -- Por phone_whatsapp (se existir a coluna)
      (phone_whatsapp IS NOT NULL AND phone_whatsapp = v_contact.phone)
      OR
      -- Por email (se existir a coluna e contato tiver email)
      (email IS NOT NULL AND v_contact.email IS NOT NULL AND v_contact.email != '' AND email = v_contact.email)
      OR
      -- Por contact_id
      contact_id = v_contact.id
    )
    AND organization_id = v_organization_id
  ) INTO v_lead_exists;
  
  IF v_lead_exists THEN
    RAISE NOTICE '[LEAD_TRIGGER_V2] Lead já existe para este contato, não criando';
    RETURN NEW;
  END IF;
  
  -- 9. DETERMINAR created_by e updated_by
  v_created_by := COALESCE(NEW.created_by, v_contact.created_by, '00000000-0000-0000-0000-000000000004'::UUID);
  v_updated_by := COALESCE(NEW.updated_by, v_contact.updated_by, '00000000-0000-0000-0000-000000000004'::UUID);
  
  -- 10. CRIAR LEAD
  BEGIN
    INSERT INTO leads (
      organization_id,
      contact_id,
      source,
      lead_source,
      pipeline_stage,
      phone_whatsapp,
      email,
      full_name,
      created_by,
      updated_by
    ) VALUES (
      v_organization_id,
      v_contact.id,
      'DIRECT',
      v_lead_source,
      v_pipeline_stage,
      v_contact.phone,
      v_contact.email,
      v_contact.name,
      v_created_by,
      v_updated_by
    );
    
    RAISE NOTICE '[LEAD_TRIGGER_V2] ✅ Lead criado com sucesso! contact_id=% phone=% pipeline_stage=%', 
      v_contact.id, v_contact.phone, v_pipeline_stage;
      
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '[LEAD_TRIGGER_V2] ❌ Erro ao criar lead: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
    RAISE WARNING '[LEAD_TRIGGER_V2] Detalhes: org_id=% contact_id=% phone=%', 
      v_organization_id, v_contact.id, v_contact.phone;
  END;
  
  RETURN NEW;
  
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING '[LEAD_TRIGGER_V2] ❌ Erro geral: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
  RETURN NEW;
END;
$$;

-- 3. Criar trigger SEM condição WHEN
CREATE TRIGGER auto_create_lead_from_message_v2_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  EXECUTE FUNCTION auto_create_lead_from_message_v2();

-- 4. Comentários para documentação
COMMENT ON FUNCTION auto_create_lead_from_message_v2() IS 
  'Cria automaticamente um lead quando uma mensagem INBOUND é inserida. Versão 2 - Reescrita do zero para resolver problemas de execução.';
```

### Vantagens da Nova Abordagem

1. **Função nova com nome diferente** (`_v2`)
   - Permite manter a antiga temporariamente
   - Fácil rollback se necessário
   - Não conflita com código existente

2. **SET search_path = public**
   - Garante que não há conflitos de schema
   - Mais seguro

3. **Usa RECORD em vez de %ROWTYPE**
   - Mais flexível
   - Seleciona apenas campos necessários

4. **Validações em etapas claras**
   - Fácil de debugar
   - Cada etapa tem log específico

5. **Tratamento de erros robusto**
   - Try-catch em cada operação crítica
   - Logs detalhados de erro

6. **Sem condição WHEN**
   - Trigger sempre executa
   - Verificação dentro da função (mais confiável)

### Plano de Implementação

1. **Criar migration nova** (`036_create_lead_trigger_v2.sql`)
   - Função nova `auto_create_lead_from_message_v2()`
   - Trigger novo `auto_create_lead_from_message_v2_trigger`
   - Manter função antiga por enquanto

2. **Testar em ambiente de desenvolvimento**
   - Inserir mensagem de teste
   - Verificar se lead é criado
   - Verificar logs

3. **Se funcionar, substituir**
   - Desabilitar trigger antigo
   - Renomear função nova para nome padrão
   - Remover função antiga

4. **Documentar**
   - Comentários no código
   - README com explicação

## ❓ Decisões Pendentes

1. **Manter função antiga temporariamente?**
   - Sim: Permite rollback fácil
   - Não: Mais limpo, mas sem rollback

2. **Nome da função final?**
   - `auto_create_lead_from_message_v2()` (manter versão)
   - `auto_create_lead_from_message()` (substituir antiga)

3. **Quando aplicar?**
   - Agora (teste imediato)
   - Depois de revisar esta análise

## 📝 Próximos Passos

1. ✅ Análise completa (este documento)
2. ⏳ Decisão: Aprovar nova abordagem?
3. ⏳ Criar migration `036_create_lead_trigger_v2.sql`
4. ⏳ Testar em desenvolvimento
5. ⏳ Aplicar em produção
6. ⏳ Monitorar logs
7. ⏳ Remover código antigo (se tudo funcionar)




