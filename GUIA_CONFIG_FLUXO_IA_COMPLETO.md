# 🤖 **GUIA COMPLETO: CONFIGURAÇÃO DO FLUXO DE IA COM QUALIFICAÇÃO E AGENDAMENTO**

**Data:** 22/10/2025  
**Sistema:** Karla360  
**Versão:** 1.0

---

## 📋 **ÍNDICE**

1. [O que você quer fazer](#o-que-você-quer-fazer)
2. [O que JÁ EXISTE no sistema](#o-que-já-existe-no-sistema)
3. [O que PRECISA SER IMPLEMENTADO](#o-que-precisa-ser-implementado)
4. [PASSO A PASSO: Como Configurar](#passo-a-passo-como-configurar)
5. [Fluxo Completo Funcionando](#fluxo-completo-funcionando)

---

## 🎯 **O QUE VOCÊ QUER FAZER**

### **Fluxo Desejado:**

```
1. Cliente manda mensagem no WhatsApp
   ↓
2. IA do Agente responde automaticamente
   ↓
3. IA qualifica o lead (extrai informações)
   ↓
4. IA muda status do lead no CRM para "QUALIFICADO"
   ↓
5. IA agenda reunião no Google Calendar
   ↓
6. Lead muda para status "AGENDADO" no CRM
   ↓
7. Corretor vê apenas leads AGENDADOS
   ↓
8. Corretor fala só com quem já está qualificado e agendado
```

---

## ✅ **O QUE JÁ EXISTE NO SISTEMA**

### **1. Prompt Principal do Agente**

**Localização:**
- **Interface:** `http://localhost:3000/dashboard/corretor/agentes-ia/[ID]`
- **Aba:** "Configurações" → "Conversa" → **"Prompt do Sistema (IA)"**
- **Campo:** `conversation_context` (banco de dados)

**O que faz:**
- Define **COMO** o agente se comporta
- Define **PERSONALIDADE** do agente
- Define **REGRAS** de atendimento

**Exemplo de Prompt:**
```
Você é Zaia, assistente virtual da Karla, proprietária do Garden 509 - Manhattan.

OBJETIVO:
Qualificar leads interessados em imóveis de alto padrão.

COMO QUALIFICAR:
1. Pergunte o nome completo
2. Descubra o orçamento disponível
3. Identifique a localização de interesse
4. Pergunte sobre o prazo de compra
5. Descubra se é 1ª compra ou troca

REGRAS:
- Seja amigável e profissional
- Use emojis quando apropriado
- Após qualificar, ofereça agendamento
- Nunca dê informações falsas
```

---

### **2. Conexão com WhatsApp Web**

**✅ JÁ ESTÁ IMPLEMENTADO!**

**Localização:**
- **Interface:** `http://localhost:3000/dashboard/corretor/agentes-ia/[ID]`
- **Aba:** "Canais"
- **Canal:** **WhatsApp Web** (já conectado com QR Code)

**Status Atual:**
- ✅ WhatsApp Web conectado
- ✅ QR Code funcionando
- ✅ Mensagens chegando no Inbox
- ✅ IA pode responder automaticamente

**Código relevante:**
- `ws-bot/src/index.ts` (microserviço Baileys)
- `src/app/api/whatsapp/qr-code/route.ts`
- `src/components/WhatsappQRClient.tsx`

---

### **3. Qualificação de Leads pela IA**

**✅ JÁ ESTÁ IMPLEMENTADO!**

**Arquivo:** `src/lib/ai/lead-qualifier.ts`

**O que a IA já faz:**
```typescript
- ✅ Analisa conversas automaticamente
- ✅ Extrai dados estruturados:
  - Nome completo
  - Orçamento (min/max)
  - Localização de interesse
  - Tipo de imóvel
  - Prazo de compra
  - Forma de pagamento
- ✅ Calcula score (0-100)
- ✅ Identifica sentimento (POSITIVE, NEUTRAL, NEGATIVE)
- ✅ Identifica intenção (BUY, RENT, INVEST)
- ✅ Identifica urgência (LOW, MEDIUM, HIGH)
- ✅ Sugere próximo estágio do pipeline
```

**Pipeline de Status já existente:**
```typescript
{
  new_ai: 'Novos Leads IA',        // Lead novo da IA
  qualified: 'Qualificado',         // ✅ Já existe!
  contact_made: 'Contato Realizado',
  meeting: 'Reunião Agendada',      // Pode usar como "AGENDADO"
  proposal: 'Proposta Enviada',
  negotiation: 'Em Negociação',
  won: 'Ganho',
  lost: 'Perdido'
}
```

**Status no banco:**
```sql
lead_status ENUM: 
  - 'NEW'
  - 'QUALIFIED'      ✅ Já existe!
  - 'NEGOTIATION'
  - 'WON'
  - 'LOST'
```

---

### **4. Integração Google Calendar**

**⚠️ PARCIALMENTE IMPLEMENTADO**

**Localização:**
- **Interface:** `http://localhost:3000/dashboard/corretor/agentes-ia/[ID]`
- **Aba:** "Integrações"
- **Integração:** **Google Calendar**

**Status Atual:**
- ✅ UI existe (botão "CONFIGURAR INTEGRAÇÃO")
- ✅ Estrutura no banco (`ai_agent_integrations`)
- ✅ Tipo definido (`GOOGLE_CALENDAR`)
- ❌ **Lógica de agendamento NÃO implementada**
- ❌ **OAuth2 do Google NÃO configurado**

**Estrutura existente:**
```typescript
google_calendar?: {
  client_id: string         // OAuth2 Client ID
  client_secret: string     // OAuth2 Secret
  refresh_token: string     // Token de acesso
}
```

---

## ❌ **O QUE PRECISA SER IMPLEMENTADO**

### **1. Ação Automática: Mudar Status do Lead**

**O QUE FALTA:**
```
Quando IA qualificar um lead:
  → Chamar função que atualiza status no banco
  → Mudar de "NEW" para "QUALIFIED"
  → Registrar log da ação
```

**Arquivo a criar/modificar:**
- `src/lib/ai/actions/update-lead-status.ts` (CRIAR)
- `src/app/api/ai-agents/[agentId]/test-chat/route.ts` (MODIFICAR)

**Complexidade:** ⭐⭐ (Fácil - 30 minutos)

---

### **2. Intenção: Agendar Reunião**

**O QUE FALTA:**
```
Criar uma INTENÇÃO chamada "Agendar Reunião"
  → Palavras-chave: "agendar", "marcar", "visita", "reunião"
  → Ação: Criar evento no Google Calendar
  → Mudar status para "MEETING" (Agendado)
```

**Onde configurar:**
- **Interface:** `http://localhost:3000/dashboard/corretor/agentes-ia/[ID]`
- **Aba:** "Intenções"
- **Botão:** "+ Nova Intenção"

**Estrutura:**
```json
{
  "name": "Agendar Reunião",
  "description": "Agenda reunião com o cliente",
  "trigger_keywords": ["agendar", "marcar", "visita", "reunião", "encontro"],
  "action_config": {
    "action_type": "schedule_meeting",
    "calendar_service": "google",
    "default_duration": 60,
    "default_location": "Escritório"
  }
}
```

**Arquivo a criar:**
- `src/lib/ai/actions/schedule-meeting.ts` (CRIAR)

**Complexidade:** ⭐⭐⭐⭐ (Difícil - 3-4 horas)

---

### **3. Integração Completa Google Calendar**

**O QUE FALTA:**

#### **3.1. OAuth2 do Google**
```
1. Criar projeto no Google Cloud Console
2. Habilitar Google Calendar API
3. Criar credenciais OAuth2
4. Implementar fluxo de autenticação
5. Salvar refresh_token no banco
```

**Documentação:** https://developers.google.com/calendar/api/guides/auth

#### **3.2. Função de Criar Evento**
```typescript
async function createGoogleCalendarEvent(
  agentId: string,
  contactInfo: {
    name: string,
    email?: string,
    phone: string
  },
  meetingInfo: {
    date: string,
    time: string,
    duration: number,
    title?: string
  }
): Promise<GoogleCalendarEvent>
```

**Arquivo a criar:**
- `src/lib/integrations/google-calendar.ts` (CRIAR)

**Pacote NPM necessário:**
```bash
npm install googleapis
```

**Complexidade:** ⭐⭐⭐⭐⭐ (Muito Difícil - 6-8 horas)

---

### **4. Novo Status: "AGENDADO"**

**OPÇÃO 1: Usar status existente "meeting"**
```
✅ Mais rápido
✅ Já existe no pipeline
❌ Nome em inglês
```

**OPÇÃO 2: Criar novo status "AGENDADO"**
```
❌ Precisa migration no banco
❌ Precisa atualizar ENUMs
✅ Nome em português
```

**Recomendação:** **USAR "meeting"** e trocar o label na UI

**Arquivo a modificar:**
- `src/hooks/use-leads.ts` (linha 36-44)

```typescript
// Trocar label
const PIPELINE_STAGES = {
  new_ai: 'Novos Leads IA',
  qualified: 'Qualificado',
  contact_made: 'Contato Realizado',
  meeting: 'Agendado',              // ✅ Mudar aqui
  proposal: 'Proposta Enviada',
  negotiation: 'Em Negociação',
  won: 'Ganho',
  lost: 'Perdido'
}
```

**Complexidade:** ⭐ (Muito Fácil - 5 minutos)

---

### **5. Filtro: Apenas Leads Agendados**

**O QUE FALTA:**
```
Na página de Leads/CRM:
  → Adicionar filtro "Apenas Agendados"
  → Filtrar leads com status "meeting"
  → Ordenar por data de agendamento
```

**Arquivo a modificar:**
- `src/app/dashboard/corretor/leads/page.tsx`
- `src/hooks/use-leads.ts`

**Complexidade:** ⭐⭐ (Fácil - 1 hora)

---

## 🛠️ **PASSO A PASSO: COMO CONFIGURAR**

### **FASE 1: CONFIGURAÇÃO BÁSICA (VOCÊ FAZ AGORA)**

#### **1.1. Configurar Prompt do Agente**

**Onde:** `http://localhost:3000/dashboard/corretor/agentes-ia/[ID]`  
**Aba:** Configurações → Conversa

**Prompt Recomendado:**
```
Você é Zaia, assistente virtual da Karla, proprietária do Garden 509 - Manhattan.

OBJETIVO PRINCIPAL:
Qualificar leads interessados em imóveis de alto padrão e agendar reuniões.

ROTEIRO DE QUALIFICAÇÃO:
1. Cumprimente o cliente de forma amigável
2. Pergunte o nome completo
3. Descubra o orçamento disponível (ex: "Qual a faixa de investimento?")
4. Identifique a localização de interesse (bairros)
5. Pergunte sobre o prazo de compra (imediato, curto, longo prazo)
6. Descubra se é primeira compra ou troca

APÓS QUALIFICAR (quando tiver todas as informações):
- Ofereça agendar uma conversa com a Karla
- Pergunte: "Que tal marcarmos uma conversa com a Karla? Qual dia e horário seria melhor para você?"
- Sugira dias e horários (Segunda a Sexta, 9h às 18h)

REGRAS:
- Seja amigável e use emojis 😊
- Faça perguntas abertas para extrair informações
- Nunca invente preços ou disponibilidade
- Se não souber algo, seja honesto
- Após agendar, confirme data/hora claramente

EXEMPLO DE CONVERSA:
Cliente: "Olá, tenho interesse"
Você: "Olá! 😊 Que prazer falar com você! Meu nome é Zaia, assistente da Karla. 

Antes de mais nada, qual é o seu nome completo?"

Cliente: "João Silva"
Você: "Prazer, João! Para eu poder ajudar melhor, qual faixa de investimento você está considerando?"
```

**Salve:** Clique em "Salvar Alterações"

---

#### **1.2. Verificar Conexão WhatsApp**

**Onde:** `http://localhost:3000/dashboard/corretor/agentes-ia/[ID]`  
**Aba:** Canais

**Verificar:**
- ✅ WhatsApp Web está **"Conectado"** (verde)
- ✅ Tem ícone de ✓ ao lado

**Se não estiver conectado:**
1. Clique em "Ver QR Code"
2. Escaneie com WhatsApp
3. Aguarde conectar

---

#### **1.3. Ativar Qualificação Automática**

**Onde:** `http://localhost:3000/dashboard/corretor/agentes-ia/[ID]`  
**Aba:** Configurações → Conversa

**Configurações importantes:**
- ✅ **Qualificar Leads Automaticamente:** ATIVADO
- ✅ **Responder Automaticamente:** ATIVADO (se quiser IA responder sozinha)
- ⚠️ **Transferir para Humano:** DESATIVADO (se quiser IA handle tudo)

---

#### **1.4. Criar Intenção "Agendar Reunião" (Manual)**

**Onde:** `http://localhost:3000/dashboard/corretor/agentes-ia/[ID]`  
**Aba:** Intenções

**Clique:** "+ Nova Intenção"

**Preencher:**
- **Nome:** Agendar Reunião
- **Descrição:** Agenda reunião com cliente qualificado
- **Quando usar:** Quando o cliente aceitar agendar após qualificação
- **Palavras-chave:**
  - agendar
  - marcar
  - visita
  - reunião
  - encontro
  - horário
  - disponibilidade

**Salvar:** Clique em "Continuar" → "Cadastrar"

**⚠️ IMPORTANTE:** Por enquanto, isso é apenas **informativo** para a IA. A ação de agendar no Google Calendar **ainda precisa ser implementada** (Fase 2).

---

### **FASE 2: DESENVOLVIMENTO (EU FAÇO)**

#### **2.1. Implementar Mudança Automática de Status**

**O que vou fazer:**
```typescript
// src/lib/ai/actions/update-lead-status.ts
export async function updateLeadStatusAuto(
  leadId: string,
  newStatus: 'QUALIFIED' | 'MEETING',
  reason: string
): Promise<void> {
  // 1. Atualizar status no banco
  // 2. Registrar log de ação da IA
  // 3. Atualizar pipeline stage
}
```

**Integração com qualificação:**
```typescript
// Após IA qualificar, automaticamente:
if (qualification.score >= 70) {
  await updateLeadStatusAuto(leadId, 'QUALIFIED', 'IA qualificou automaticamente')
}
```

**Tempo estimado:** 30-45 minutos  
**Complexidade:** ⭐⭐ Fácil

---

#### **2.2. Trocar Label "meeting" para "Agendado"**

**Onde:** `src/hooks/use-leads.ts`

**Mudança:**
```typescript
const PIPELINE_STAGES = {
  new_ai: 'Novos Leads IA',
  qualified: 'Qualificado',
  contact_made: 'Contato Realizado',
  meeting: 'Agendado',  // ✅ Aqui
  proposal: 'Proposta Enviada',
  negotiation: 'Em Negociação',
  won: 'Ganho',
  lost: 'Perdido'
}
```

**Tempo estimado:** 5 minutos  
**Complexidade:** ⭐ Muito Fácil

---

#### **2.3. Configurar Google Calendar OAuth2**

**Passos:**

1. **Google Cloud Console:**
   - Criar projeto "Karla360"
   - Ativar Google Calendar API
   - Criar credenciais OAuth2
   - Adicionar `http://localhost:3000/api/auth/google/callback` como redirect URI

2. **Variáveis de Ambiente (.env.local):**
```bash
GOOGLE_CLIENT_ID=seu-client-id
GOOGLE_CLIENT_SECRET=seu-secret
```

3. **Implementar OAuth Flow:**
```typescript
// src/app/api/integrations/google/oauth/route.ts
export async function GET(req: Request) {
  // 1. Redirecionar para Google OAuth
  // 2. Receber código de autorização
  // 3. Trocar por access_token e refresh_token
  // 4. Salvar no banco (ai_agent_integrations)
}
```

**Tempo estimado:** 2-3 horas  
**Complexidade:** ⭐⭐⭐⭐ Difícil

---

#### **2.4. Implementar Criação de Eventos no Calendar**

**Arquivo:** `src/lib/integrations/google-calendar.ts`

```typescript
import { google } from 'googleapis'

export async function createCalendarEvent(
  agentId: string,
  contactData: {
    name: string,
    email?: string,
    phone: string
  },
  eventData: {
    date: string,      // "2025-10-23"
    time: string,      // "14:00"
    duration: number   // 60 (minutos)
  }
): Promise<{ eventId: string, eventLink: string }> {
  // 1. Buscar credenciais do agente
  const integration = await getGoogleIntegration(agentId)
  
  // 2. Criar cliente OAuth2
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  )
  oauth2Client.setCredentials({
    refresh_token: integration.config.refresh_token
  })
  
  // 3. Criar evento
  const calendar = google.calendar({ version: 'v3', auth: oauth2Client })
  
  const event = await calendar.events.insert({
    calendarId: 'primary',
    requestBody: {
      summary: `Reunião com ${contactData.name}`,
      description: `Cliente: ${contactData.name}\nTelefone: ${contactData.phone}`,
      start: {
        dateTime: `${eventData.date}T${eventData.time}:00-03:00`,
        timeZone: 'America/Sao_Paulo'
      },
      end: {
        dateTime: calculateEndTime(eventData.date, eventData.time, eventData.duration),
        timeZone: 'America/Sao_Paulo'
      },
      attendees: [
        { email: contactData.email }
      ],
      conferenceData: {
        createRequest: {
          requestId: generateId()
        }
      }
    },
    conferenceDataVersion: 1
  })
  
  return {
    eventId: event.data.id,
    eventLink: event.data.htmlLink
  }
}
```

**Tempo estimado:** 3-4 horas  
**Complexidade:** ⭐⭐⭐⭐⭐ Muito Difícil

---

#### **2.5. Integrar Agendamento com Intenção**

**Arquivo:** `src/app/api/ai-agents/[agentId]/execute-intention/route.ts`

```typescript
export async function POST(req: Request, { params }: { params: { agentId: string } }) {
  const { intentionId, contactId, extractedData } = await req.json()
  
  // 1. Buscar intenção
  const intention = await getIntention(intentionId)
  
  // 2. Se for "Agendar Reunião"
  if (intention.action_config.action_type === 'schedule_meeting') {
    // 3. Extrair data/hora da conversa
    const { date, time } = extractedData
    
    // 4. Criar evento no Google Calendar
    const event = await createCalendarEvent(agentId, contactData, { date, time, duration: 60 })
    
    // 5. Atualizar lead para "MEETING" (Agendado)
    await updateLeadStatusAuto(leadId, 'MEETING', `Agendado para ${date} às ${time}`)
    
    // 6. Retornar confirmação
    return {
      success: true,
      message: `✅ Reunião agendada para ${date} às ${time}. Link: ${event.eventLink}`
    }
  }
}
```

**Tempo estimado:** 2-3 horas  
**Complexidade:** ⭐⭐⭐⭐ Difícil

---

#### **2.6. Adicionar Filtro "Apenas Agendados"**

**Onde:** `src/app/dashboard/corretor/leads/page.tsx`

**Adicionar botão:**
```tsx
<Button 
  variant={filter === 'agendados' ? 'default' : 'outline'}
  onClick={() => setFilter('agendados')}
>
  📅 Apenas Agendados
</Button>
```

**Filtrar dados:**
```typescript
const filteredLeads = leads.filter(lead => {
  if (filter === 'agendados') {
    return lead.pipeline_stage === 'meeting'
  }
  return true
})
```

**Tempo estimado:** 1 hora  
**Complexidade:** ⭐⭐ Fácil

---

## 🎯 **FLUXO COMPLETO FUNCIONANDO**

### **Como Vai Funcionar na Prática:**

#### **1. Cliente Envia Mensagem no WhatsApp**
```
Cliente: "Olá, tenho interesse em um apartamento"
```

**Sistema:**
- ✅ Mensagem chega no ws-bot (Baileys)
- ✅ Enviada para `/api/inbox/broadcast`
- ✅ Aparece no Inbox do corretor

---

#### **2. IA Responde Automaticamente**
```
IA (Zaia): "Olá! 😊 Que prazer falar com você! 
Meu nome é Zaia, assistente da Karla.

Antes de mais nada, qual é o seu nome completo?"
```

**Sistema:**
- ✅ IA usa prompt configurado
- ✅ Resposta enviada via WhatsApp
- ✅ Conversa salva no banco

---

#### **3. IA Qualifica o Lead**

**Conversa continua:**
```
Cliente: "João Silva"
IA: "Prazer, João! Para eu poder ajudar melhor, 
qual faixa de investimento você está considerando?"

Cliente: "Entre 1,5 e 2 milhões"
IA: "Ótimo! E qual região você prefere?"

Cliente: "Manhattan ou Brooklin"
IA: "Perfeito! É para morar ou investir?"

Cliente: "Para morar, queremos nos mudar em 3 meses"
```

**Sistema (automático):**
```typescript
// IA analisa conversa
const qualification = await qualifyLead(contactId, agentId)

// Resultado:
{
  score: 85,
  sentiment: 'POSITIVE',
  intent: 'BUY',
  urgency: 'HIGH',
  extracted_data: {
    full_name: 'João Silva',
    min_price: 1500000,
    max_price: 2000000,
    location_interest: ['Manhattan', 'Brooklin'],
    timeline: 'Curto Prazo (3 meses)',
    search_objective: 'Comprar'
  }
}

// ✅ AUTOMÁTICO: Muda status para "QUALIFIED"
await updateLeadStatusAuto(leadId, 'QUALIFIED', 'Score: 85/100')
```

**No CRM:**
- Lead aparece como **"Qualificado"** ✅
- Dados estruturados preenchidos
- Score visível

---

#### **4. IA Oferece Agendamento**
```
IA: "Perfeito, João! Tenho todas as informações. 😊

Que tal marcarmos uma conversa com a Karla para 
mostrar opções perfeitas para você?

Ela pode atender Segunda a Sexta, das 9h às 18h.
Qual dia seria melhor?"
```

---

#### **5. Cliente Aceita Agendar**
```
Cliente: "Pode ser quinta-feira às 14h?"

IA: "Perfeito! Vou agendar quinta-feira, 23/10, 
às 14h com a Karla. ✅

Você receberá um convite no seu email/WhatsApp 
com o link da reunião.

Confirma?"

Cliente: "Confirmo!"
```

**Sistema (automático):**
```typescript
// 1. IA detecta intenção "Agendar Reunião"
const intention = detectIntention(message, intentions)

// 2. Extrai data/hora
const { date, time } = extractDateTime(message) // "2025-10-23", "14:00"

// 3. Cria evento no Google Calendar
const event = await createCalendarEvent(agentId, {
  name: 'João Silva',
  email: 'joao@example.com',
  phone: '+5511999999999'
}, {
  date: '2025-10-23',
  time: '14:00',
  duration: 60
})

// 4. ✅ AUTOMÁTICO: Muda status para "MEETING" (Agendado)
await updateLeadStatusAuto(leadId, 'MEETING', 'Agendado para 23/10 às 14h')

// 5. Confirma para o cliente
return `✅ Reunião confirmada para quinta-feira, 23/10, às 14h!

Link da reunião: ${event.eventLink}

A Karla já recebeu a confirmação. Te aguardamos! 😊`
```

**No CRM:**
- Lead muda para **"Agendado"** 📅
- Aparece data/hora do agendamento
- Link do Google Meet salvo

**No Google Calendar (Karla):**
- ✅ Evento criado: "Reunião com João Silva"
- ✅ Data: 23/10/2025 às 14h
- ✅ Link do Meet gerado
- ✅ Descrição: Cliente João Silva, Tel: +5511999999999

---

#### **6. Corretor Vê Apenas Agendados**

**Interface:** `http://localhost:3000/dashboard/corretor/leads`

**Corretor clica:** "📅 Apenas Agendados"

**Vê:**
```
Lead: João Silva
Status: Agendado
Data: 23/10/2025 às 14:00
Score: 85/100
Orçamento: R$ 1,5M - R$ 2M
Localização: Manhattan, Brooklin
Urgência: Alta (3 meses)

[Ver Conversa] [Abrir no Calendar] [Ligar]
```

**Corretor:**
- ✅ Sabe exatamente quem é o cliente
- ✅ Tem todas as informações já qualificadas
- ✅ Sabe quando vai falar
- ✅ Não perde tempo com não qualificados

---

## 📊 **RESUMO: O QUE TEM E O QUE FALTA**

### **✅ JÁ EXISTE (100% Funcional)**

| Funcionalidade | Status | Onde Está |
|----------------|--------|-----------|
| Prompt do Sistema | ✅ | Configurações → Conversa |
| WhatsApp Web Conectado | ✅ | Canais → WhatsApp Web |
| IA Responde Automaticamente | ✅ | test-chat API |
| Qualificação de Leads | ✅ | lead-qualifier.ts |
| Status "QUALIFIED" | ✅ | Banco de dados |
| Status "MEETING" | ✅ | Banco de dados |
| Pipeline de Leads | ✅ | use-leads.ts |
| Estrutura de Intenções | ✅ | Intenções (UI + DB) |
| Estrutura Integrações | ✅ | ai_agent_integrations |

---

### **❌ PRECISA IMPLEMENTAR**

| Funcionalidade | Complexidade | Tempo Estimado |
|----------------|--------------|----------------|
| Mudança Automática de Status | ⭐⭐ Fácil | 30-45 min |
| Trocar "meeting" → "Agendado" | ⭐ Muito Fácil | 5 min |
| Google OAuth2 Config | ⭐⭐⭐⭐ Difícil | 2-3 horas |
| Criar Evento no Calendar | ⭐⭐⭐⭐⭐ Muito Difícil | 3-4 horas |
| Executar Intenção de Agendar | ⭐⭐⭐⭐ Difícil | 2-3 horas |
| Filtro "Apenas Agendados" | ⭐⭐ Fácil | 1 hora |

**TOTAL:** 9-12 horas de desenvolvimento

---

## 🚀 **PRÓXIMOS PASSOS**

### **AGORA (Você pode fazer):**

1. ✅ Configure o Prompt do Sistema com roteiro de qualificação
2. ✅ Verifique conexão WhatsApp Web
3. ✅ Ative "Qualificar Leads Automaticamente"
4. ✅ Crie Intenção "Agendar Reunião" (informativa)
5. ✅ Teste conversando com o agente

### **DEPOIS (Eu implemento):**

1. ⚙️ Mudança automática de status
2. ⚙️ Label "Agendado" no pipeline
3. ⚙️ Google Calendar OAuth2
4. ⚙️ Criação de eventos
5. ⚙️ Execução de intenções
6. ⚙️ Filtro de agendados

---

## 💡 **DÚVIDAS FREQUENTES**

### **1. Posso usar sem Google Calendar por enquanto?**
**Sim!** Você pode configurar o prompt para que a IA:
- Qualifique automaticamente ✅
- Mude status para "QUALIFICADO" ✅ (quando eu implementar)
- Pergunte sobre agendamento ✅
- Informe que "Karla entrará em contato" ✅
- Corretor agenda manualmente no Google Calendar

### **2. A IA vai responder TUDO sozinha?**
**Você decide!** Em Configurações:
- **Responder Automaticamente:** ATIVADO = IA responde tudo
- **Transferir para Humano:** ATIVADO = IA pede ajuda quando não sabe

### **3. Quanto tempo leva para implementar tudo?**
**Desenvolvimento:** 9-12 horas  
**Testes:** 2-3 horas  
**TOTAL:** 2 dias de trabalho

---

## ✅ **CHECKLIST DE IMPLEMENTAÇÃO**

### **Fase 1: Configuração (Você) - 30 minutos**
- [ ] Configurar Prompt do Sistema
- [ ] Verificar WhatsApp conectado
- [ ] Ativar Qualificação Automática
- [ ] Criar Intenção "Agendar Reunião"
- [ ] Testar conversa com agente

### **Fase 2: Desenvolvimento (Eu) - 2 dias**
- [ ] Implementar mudança automática de status
- [ ] Trocar label "meeting" → "Agendado"
- [ ] Configurar Google OAuth2
- [ ] Implementar criação de eventos
- [ ] Integrar intenção com Calendar
- [ ] Adicionar filtro "Agendados"
- [ ] Testar fluxo completo

### **Fase 3: Testes e Ajustes - 4 horas**
- [ ] Teste: Cliente qualificado automaticamente
- [ ] Teste: Status muda para QUALIFIED
- [ ] Teste: Agendamento cria evento no Calendar
- [ ] Teste: Status muda para MEETING
- [ ] Teste: Filtro mostra apenas agendados
- [ ] Ajustes finais no prompt

---

## 📞 **PRECISA DE AJUDA?**

**Entendeu tudo?** Me confirme para eu começar a implementar!

**Tem dúvidas?** Me pergunte antes de começar.

**Quer testar antes?** Posso fazer só a Fase 2.1 (mudança de status) para você ver funcionando!

---

**Criado em:** 22/10/2025  
**Versão:** 1.0  
**Status:** Aguardando autorização para implementar

