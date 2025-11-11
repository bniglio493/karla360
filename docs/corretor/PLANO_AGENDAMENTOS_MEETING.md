# 📅 PLANO: Integração Agendamentos com Estágio "Agendados"

**Data:** 03/11/2025  
**Status:** 📋 PLANEJADO  
**Prioridade:** 🔴 ALTA

---

## 🎯 OBJETIVO

Integrar o estágio "Agendados" (meeting) do CRM com sistema de agendamentos obrigatórios, permitindo:
- ✅ **Obrigatoriedade de agendamento ao mover lead para "Agendados"**
- ✅ **Agendamento SEMPRE criado na agenda do sistema (tabela `tasks`)**
- ✅ **Google Calendar é APENAS sincronização opcional (toggle)**
- ✅ **Sistema funciona 100% sem Google Calendar**
- ✅ Tipos de agendamento: ligação, visita, videoconferência, reunião
- ✅ Integração com IA para agendamentos automatizados
- ✅ 100% seguro sem quebrar funcionalidades existentes

**⚠️ IMPORTANTE:** O agendamento é **SEMPRE** criado na tabela `tasks` (agenda do sistema), independente do Google Calendar. O Google Calendar é apenas uma sincronização opcional para quem quer ver no calendário externo.

---

## 📋 ANÁLISE TÉCNICA

### **O que já existe:**
- ✅ Tabela `tasks` com `lead_id`, `type`, `due_date`
- ✅ Tabela `reminders` com `lead_id`, `type`, `due_date`
- ✅ Google Calendar integration completa (`google-calendar.ts`)
- ✅ Estágio "meeting" no pipeline do CRM
- ✅ API `/api/ai-agents/[agentId]/schedule-meeting` funcional

### **O que precisa:**
1. Expandir `tasks` com campos Google Calendar
2. Expandir enum `task_type` para novos tipos
3. Validação obrigatória ao mover para "meeting"
4. Modal de agendamento obrigatório
5. Integração Google Calendar opcional (toggle)
6. Integração com IA existente

---

## 🏗️ IMPLEMENTAÇÃO

### **FASE 1: Migration Segura (SEMPRE PRIMEIRO)**

**Arquivo:** `supabase/migrations/[timestamp]_expand_tasks_for_meetings.sql`

```sql
-- ✅ Expandir tabela tasks com campos para Google Calendar
-- TODOS os campos são opcionais e com DEFAULT para não quebrar dados existentes

ALTER TABLE tasks 
ADD COLUMN IF NOT EXISTS sync_to_google_calendar BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS google_event_id TEXT,
ADD COLUMN IF NOT EXISTS event_duration INTEGER DEFAULT 60, -- minutos
ADD COLUMN IF NOT EXISTS location TEXT, -- Para visitas presenciais
ADD COLUMN IF NOT EXISTS meet_link TEXT, -- Link de videoconferência
ADD COLUMN IF NOT EXISTS attendees JSONB DEFAULT '[]'::jsonb; -- Lista de participantes

-- ✅ Expandir enum task_type com novos tipos de agendamento
ALTER TYPE task_type ADD VALUE IF NOT EXISTS 'VISIT'; -- Visita presencial
ALTER TYPE task_type ADD VALUE IF NOT EXISTS 'VIDEO_CALL'; -- Videoconferência

-- ✅ Índice para performance ao buscar tasks futuras de um lead
CREATE INDEX IF NOT EXISTS idx_tasks_lead_future 
ON tasks(lead_id, due_date) 
WHERE status != 'COMPLETED' AND due_date > NOW();

-- ✅ Índice para Google Calendar sync
CREATE INDEX IF NOT EXISTS idx_tasks_google_sync 
ON tasks(sync_to_google_calendar, google_event_id) 
WHERE sync_to_google_calendar = true;

-- ✅ Comentários para documentação
COMMENT ON COLUMN tasks.sync_to_google_calendar IS 'Se true, sincroniza com Google Calendar';
COMMENT ON COLUMN tasks.google_event_id IS 'ID do evento no Google Calendar (se sincronizado)';
COMMENT ON COLUMN tasks.event_duration IS 'Duração do evento em minutos';
COMMENT ON COLUMN tasks.location IS 'Localização física (para visitas)';
COMMENT ON COLUMN tasks.meet_link IS 'Link de videoconferência (Google Meet, Zoom, etc)';
COMMENT ON COLUMN tasks.attendees IS 'Lista JSON de participantes: [{"email": "...", "name": "..."}]';
```

**✅ Garantias de Segurança:**
- Usa `IF NOT EXISTS` - idempotente (pode rodar múltiplas vezes)
- Campos com DEFAULT - não afeta tasks existentes
- Não modifica dados existentes
- Não remove colunas existentes

---

### **FASE 2: Modal de Agendamento**

**Arquivo:** `src/components/crm/schedule-meeting-modal.tsx`

**Funcionalidades:**
- Modal obrigatório ao tentar mover para "meeting" sem agendamento
- Campos:
  - **Tipo de Agendamento** (select):
    - Ligação (CALL)
    - Visita Presencial (VISIT)
    - Videoconferência (VIDEO_CALL)
    - Reunião (MEETING)
    - Follow-up (FOLLOW_UP)
  - **Data e Hora** (datetime-local)
  - **Duração** (select: 15min, 30min, 60min, 90min, 120min)
  - **Localização** (input, obrigatório se tipo = VISIT)
  - **Descrição** (textarea)
  - **Participantes** (multi-select de emails, opcional)
  - **Toggle:** "📅 Sincronizar com Google Calendar" (checkbox)

**Comportamento:**
- ✅ **SEMPRE cria task na tabela `tasks` (agenda do sistema)** - OBRIGATÓRIO
- ✅ **Google Calendar é OPCIONAL** - Apenas se toggle estiver ativo:
  - Verifica se usuário tem Google Calendar conectado
  - Cria evento no Google Calendar via API existente
  - Salva `google_event_id` na task para controle
  - Se falhar, mostra aviso mas **task ainda é criada** (sistema funciona sem Google)
- ✅ **Sistema funciona 100% sem Google Calendar** - Usuário pode usar apenas agenda interna

---

### **FASE 3: Validação no Hook**

**Arquivo:** `src/hooks/use-leads.ts` (modificar `updateLeadStatus`)

**Modificações:**

```typescript
// Antes de mover para "meeting", verificar se tem task futura
if (newStage === 'meeting') {
  // Verificar se lead já tem task futura não completada
  const { data: existingTasks, error: tasksError } = await supabase
    .from('tasks')
    .select('id')
    .eq('lead_id', leadId)
    .eq('status', 'PENDING')
    .gte('due_date', new Date().toISOString())
    .limit(1)
  
  if (tasksError) {
    console.error('Erro ao verificar tasks:', tasksError)
    throw new Error('Erro ao verificar agendamentos')
  }
  
  // Se não tem task futura, lançar erro específico
  if (!existingTasks || existingTasks.length === 0) {
    throw new Error('MEETING_REQUIRES_SCHEDULE') // Erro customizado
  }
}
```

**No componente CRM (`page.tsx`):**
- Capturar erro `MEETING_REQUIRES_SCHEDULE`
- Abrir `ScheduleMeetingModal` automaticamente
- Após criar agendamento, retry mover para "meeting"

---

### **FASE 4: API para Criar Task + Google Calendar**

**Arquivo:** `src/app/api/tasks/create-with-calendar/route.ts`

**Funcionalidades:**
- ✅ **SEMPRE criar task na tabela `tasks` primeiro** (agenda do sistema)
- ✅ **Se `sync_to_google_calendar = true` (opcional):**
  - Buscar credenciais do usuário/agente
  - Criar evento no Google Calendar
  - Salvar `google_event_id` na task
  - Retornar link do evento
- ✅ **Se `sync_to_google_calendar = false` ou falhar:**
  - Task ainda é criada normalmente
  - Sistema funciona sem Google Calendar
  - Usuário gerencia agendamentos apenas na agenda interna

**Request:**
```typescript
{
  leadId: string
  type: 'CALL' | 'VISIT' | 'VIDEO_CALL' | 'MEETING' | 'FOLLOW_UP'
  dueDate: string // ISO datetime
  duration: number // minutos
  title: string
  description?: string
  location?: string
  attendees?: Array<{email: string, name?: string}>
  syncToGoogleCalendar: boolean
  agentId?: string // Para IA usar
}
```

**Response:**
```typescript
{
  task: Task
  googleEvent?: {
    id: string
    htmlLink: string
    meetLink?: string
  }
}
```

---

### **FASE 5: Integração com IA**

**Arquivo:** `src/lib/ai/actions/execute-intention.ts` (modificar)

**Quando IA detecta intenção de agendar:**
1. **SEMPRE criar task via API `create-with-calendar`** (agenda do sistema)
2. **Se agente tem Google Calendar conectado E usuário configurou sync:**
   - Tenta sincronizar com Google Calendar (opcional)
   - Se falhar, task ainda é criada normalmente
3. Mover lead para estágio "meeting" automaticamente
4. Retornar confirmação para IA responder ao usuário

**⚠️ IMPORTANTE:**
- IA **SEMPRE cria task na agenda interna** (obrigatório)
- Google Calendar é opcional - apenas se agente tiver conectado
- Se Google Calendar falhar, agendamento ainda é criado na agenda interna
- Sistema funciona 100% sem Google Calendar para IA também

---

## 🔒 GARANTIAS DE SEGURANÇA

### **1. Migrations Idempotentes**
- ✅ Usa `IF NOT EXISTS` e `IF NOT EXISTS VALUE`
- ✅ Pode rodar múltiplas vezes sem erro
- ✅ Não modifica dados existentes

### **2. Backward Compatibility**
- ✅ Tasks existentes continuam funcionando
- ✅ Leads já em "meeting" não são afetados
- ✅ **Google Calendar é TOTALMENTE opcional (não obrigatório)**
- ✅ **Sistema funciona 100% sem Google Calendar**
- ✅ **Agendamento sempre criado na agenda interna primeiro**

### **3. Validações Graduais**
- ✅ Validação só aplica a NOVOS movimentos para "meeting"
- ✅ Leads em "meeting" podem continuar sem task (não retroativo)
- ✅ Erro específico permite tratamento no frontend

### **4. Tratamento de Erros**
- ✅ Se Google Calendar falhar, task ainda é criada
- ✅ Se validação falhar, não move lead (mantém estágio atual)
- ✅ Logs detalhados para debug

### **5. RLS (Row Level Security)**
- ✅ Tasks já tem RLS configurado
- ✅ Novos campos herdam políticas existentes
- ✅ Google Calendar usa credenciais do usuário/agente

---

## 📝 CHECKLIST DE IMPLEMENTAÇÃO

### **Ordem Obrigatória:**

1. ✅ **Migration** (`[timestamp]_expand_tasks_for_meetings.sql`)
   - Testar localmente primeiro
   - Verificar que não quebra queries existentes

2. ✅ **Modal Component** (`ScheduleMeetingModal.tsx`)
   - Componente isolado
   - Testar criação de task sem Google Calendar

3. ✅ **API Route** (`/api/tasks/create-with-calendar`)
   - Testar criação de task
   - Testar com Google Calendar (opcional)

4. ✅ **Validação no Hook** (`use-leads.ts`)
   - Testar erro quando não tem task
   - Testar sucesso quando tem task

5. ✅ **Integração Frontend** (`page.tsx`)
   - Capturar erro e abrir modal
   - Testar fluxo completo

6. ✅ **Integração IA** (`execute-intention.ts`)
   - Testar agendamento automático pela IA
   - Testar com e sem Google Calendar

---

## 🧪 TESTES NECESSÁRIOS

### **Testes de Segurança:**
- [ ] Migration roda múltiplas vezes sem erro
- [ ] Tasks existentes continuam funcionando
- [ ] Leads em "meeting" não são afetados
- [ ] Validação só aplica a novos movimentos

### **Testes Funcionais:**
- [ ] Mover para "meeting" sem task → Abre modal
- [ ] Mover para "meeting" com task → Permite
- [ ] **Criar agendamento SEM Google Calendar → Funciona 100% (task criada na agenda)**
- [ ] **Criar agendamento COM Google Calendar → Task criada + sincroniza (opcional)**
- [ ] **Sistema funciona completamente sem Google Calendar conectado**
- [ ] **Agendamentos aparecem na agenda interna independente do Google**
- [ ] IA cria agendamento → Funciona automaticamente (com ou sem Google)

### **Testes de Edge Cases:**
- [ ] **Google Calendar desconectado → Task criada normalmente na agenda interna**
- [ ] **Google Calendar falha → Task criada, sync ignorado, sistema funciona**
- [ ] **Usuário nunca conectou Google Calendar → Sistema funciona 100%**
- [ ] **Toggle Google Calendar desativado → Apenas agenda interna, sem sync**
- [ ] Múltiplas tasks futuras → Usa a primeira
- [ ] Task passada → Não conta como válida

---

## 📊 IMPACTO

### **Arquivos a Modificar:**
- ✅ `supabase/migrations/` (nova migration)
- ✅ `src/hooks/use-leads.ts` (validação)
- ✅ `src/app/dashboard/corretor/crm/page.tsx` (captura erro)
- ✅ `src/lib/ai/actions/execute-intention.ts` (integração IA)

### **Arquivos a Criar:**
- ✅ `src/components/crm/schedule-meeting-modal.tsx`
- ✅ `src/app/api/tasks/create-with-calendar/route.ts` (cria task + opcionalmente Google Calendar)

**Fluxo de Criação:**
1. **SEMPRE cria task na tabela `tasks` primeiro** (agenda do sistema)
2. **Se toggle Google Calendar ativo E usuário conectado:**
   - Tenta sincronizar com Google Calendar
   - Se sucesso, salva `google_event_id`
   - Se falhar, task continua criada (sem sync)
3. **Sistema sempre funciona**, Google Calendar é apenas um "extra"

### **Arquivos que NÃO são modificados:**
- ✅ Tabela `tasks` - apenas expandida (não modificada)
- ✅ Tabela `leads` - sem mudanças
- ✅ Tabela `reminders` - sem mudanças
- ✅ Google Calendar integration - apenas usada (não modificada)

---

## 🚀 PRÓXIMOS PASSOS

1. Revisar este plano com o time
2. Criar migration
3. Implementar componente modal
4. Implementar API
5. Adicionar validação
6. Integrar frontend
7. Integrar IA
8. Testar tudo
9. Deploy gradual (testar em staging primeiro)

---

**Status:** ✅ Plano completo e seguro  
**Próxima Ação:** Aguardar aprovação para iniciar implementação

