# Integração Completa: Agentes IA ↔ Sistema Inbox

## 📋 Visão Geral

Este documento detalha a integração completa entre o sistema de Agentes IA (canais) e o sistema de Inbox do Fokus360, criando um fluxo unificado de comunicação onde:

- **Agentes IA** processam mensagens automaticamente nos canais configurados
- **Sistema Inbox** exibe todas as conversas de forma unificada
- **Transferência inteligente** entre IA e humanos quando necessário
- **Real-time** para atualizações instantâneas

## 🎯 Objetivos da Integração

### 1. **Unificação de Canais**
- Todos os canais (WhatsApp, Instagram, Email, etc.) aparecem no inbox
- Interface única para gerenciar todas as conversas
- Filtros por canal, status e agente responsável

### 2. **Processamento Inteligente**
- Agentes IA respondem automaticamente quando configurados
- Escalação automática para humanos quando necessário
- Contexto completo da conversa preservado

### 3. **Experiência do Usuário**
- Interface intuitiva e responsiva
- Notificações em tempo real
- Indicadores visuais claros (IA vs Humano)

## 🏗️ Arquitetura Atual vs Proposta

### Estado Atual
```
┌─────────────────┐    ┌─────────────────┐
│   Agentes IA    │    │   Sistema Inbox │
│                 │    │                 │
│ • Canais        │    │ • Conversas     │
│ • Processamento │    │ • Mensagens     │
│ • Configuração  │    │ • Filtros       │
└─────────────────┘    └─────────────────┘
        │                       │
        └───────────────────────┘
        (Integração limitada)
```

### Estado Proposto
```
┌─────────────────────────────────────────────────────────┐
│                SISTEMA UNIFICADO                        │
│                                                         │
│  ┌─────────────────┐    ┌─────────────────────────────┐ │
│  │   Agentes IA    │◄──►│      Sistema Inbox          │ │
│  │                 │    │                             │ │
│  │ • Canais        │    │ • Conversas Unificadas      │ │
│  │ • Processamento │    │ • Filtros por Agente        │ │
│  │ • Auto-resposta │    │ • Status IA/Humano          │ │
│  │ • Escalação     │    │ • Real-time Updates         │ │
│  └─────────────────┘    └─────────────────────────────┘ │
│                                                         │
│  ┌─────────────────────────────────────────────────────┐ │
│  │            CAMADA DE INTEGRAÇÃO                     │ │
│  │ • Processamento de Mensagens                       │ │
│  │ • Roteamento Inteligente                           │ │
│  │ • Gerenciamento de Estado                          │ │
│  │ • Real-time Sync                                   │ │
│  └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Diagrama de Fluxo Detalhado

```mermaid
graph TB
    subgraph "Canais de Entrada"
        WA[WhatsApp Meta]
        WW[WhatsApp Web]
        IG[Instagram]
        EM[Email]
        MS[Messenger]
    end
    
    subgraph "Camada de Processamento"
        MP[MessageProcessor]
        AR[AgentRouter]
        AI[AI Agent Engine]
    end
    
    subgraph "Camada de Estado"
        CM[ConversationManager]
        DB[(Supabase Database)]
        RT[RealtimeSync]
    end
    
    subgraph "Interface do Usuário"
        IN[Inbox Interface]
        CH[Chat Interface]
        AG[Agent Dashboard]
    end
    
    subgraph "Sistema de Escalação"
        ES[Escalation Engine]
        HU[Human Handoff]
        NO[Notification System]
    end
    
    WA --> MP
    WW --> MP
    IG --> MP
    EM --> MP
    MS --> MP
    
    MP --> AR
    AR --> AI
    AI --> CM
    CM --> DB
    CM --> RT
    RT --> IN
    RT --> CH
    RT --> AG
    
    AR --> ES
    ES --> HU
    ES --> NO
    HU --> IN
    NO --> IN
    
    IN --> CH
    CH --> MP
    AG --> AR
```

### Fluxo de Dados Detalhado

```mermaid
sequenceDiagram
    participant C as Canal
    participant MP as MessageProcessor
    participant AR as AgentRouter
    participant AI as AI Agent
    participant CM as ConversationManager
    participant DB as Database
    participant RT as RealtimeSync
    participant UI as Inbox UI
    
    C->>MP: Mensagem recebida
    MP->>AR: Processar mensagem
    AR->>AI: Encontrar agente ativo
    AI->>AR: Agente encontrado
    AR->>AI: Processar com IA
    AI->>AR: Resposta gerada
    AR->>CM: Salvar conversa
    CM->>DB: Persistir dados
    CM->>RT: Notificar mudança
    RT->>UI: Atualizar interface
    AR->>C: Enviar resposta
    
    Note over AR,ES: Se escalação necessária
    AR->>ES: Verificar escalação
    ES->>CM: Marcar como transferida
    CM->>RT: Notificar transferência
    RT->>UI: Mostrar alerta
```

## 🔧 Componentes da Integração

### 1. **Camada de Processamento de Mensagens**

#### `MessageProcessor` (Novo)
```typescript
interface MessageProcessor {
  // Processa mensagem recebida
  processIncomingMessage(message: IncomingMessage): Promise<ProcessedMessage>
  
  // Roteia para agente apropriado
  routeToAgent(message: ProcessedMessage): Promise<AgentResponse>
  
  // Escala para humano quando necessário
  escalateToHuman(conversationId: string, reason: string): Promise<void>
  
  // Atualiza status da conversa
  updateConversationStatus(conversationId: string, status: ConversationStatus): Promise<void>
}
```

#### `AgentRouter` (Novo)
```typescript
interface AgentRouter {
  // Encontra agente ativo para o canal
  findActiveAgent(channel: ChannelType, organizationId: string): Promise<AIAgent | null>
  
  // Verifica se deve escalar para humano
  shouldEscalateToHuman(message: ProcessedMessage, agent: AIAgent): Promise<boolean>
  
  // Processa resposta do agente
  processAgentResponse(response: AgentResponse): Promise<ProcessedMessage>
}
```

### 2. **Camada de Estado Unificado**

#### `ConversationManager` (Expandido)
```typescript
interface ConversationManager {
  // Busca conversas com contexto de agente
  getConversationsWithAgentContext(filters: ConversationFilters): Promise<Conversation[]>
  
  // Atualiza status da conversa
  updateConversationStatus(conversationId: string, status: ConversationStatus): Promise<void>
  
  // Marca como transferida da IA
  markAsAITransferred(conversationId: string, agentId: string): Promise<void>
  
  // Busca conversas por agente
  getConversationsByAgent(agentId: string): Promise<Conversation[]>
}
```

### 3. **Camada de Real-time**

#### `RealtimeSync` (Novo)
```typescript
interface RealtimeSync {
  // Sincroniza mudanças de status
  syncConversationStatus(conversationId: string, status: ConversationStatus): Promise<void>
  
  // Notifica sobre novas mensagens
  notifyNewMessage(conversationId: string, message: Message): Promise<void>
  
  // Notifica sobre transferências
  notifyTransfer(conversationId: string, fromAgent: string, toHuman: string): Promise<void>
}
```

## 📊 Estrutura de Dados Expandida

### Tabela `messages` (Expandida)
```sql
ALTER TABLE messages ADD COLUMN agent_id UUID REFERENCES ai_agents(id);
ALTER TABLE messages ADD COLUMN ai_insights JSONB; -- Metadados da IA
ALTER TABLE messages ADD COLUMN escalation_reason TEXT; -- Motivo da escalação
ALTER TABLE messages ADD COLUMN transfer_timestamp TIMESTAMP WITH TIME ZONE;
```

### Tabela `conversations` (Nova)
```sql
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contact_id UUID NOT NULL REFERENCES contacts(id),
  agent_id UUID REFERENCES ai_agents(id), -- Agente responsável
  status conversation_status DEFAULT 'ai_handling', -- ai_handling, human_handling, closed
  priority priority_level DEFAULT 'normal', -- low, normal, high, urgent
  tags TEXT[],
  last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TYPE conversation_status AS ENUM ('ai_handling', 'human_handling', 'closed', 'escalated');
CREATE TYPE priority_level AS ENUM ('low', 'normal', 'high', 'urgent');
```

### Tabela `ai_agent_channels` (Expandida)
```sql
ALTER TABLE ai_agent_channels ADD COLUMN is_processing BOOLEAN DEFAULT false;
ALTER TABLE ai_agent_channels ADD COLUMN last_activity TIMESTAMP WITH TIME ZONE;
ALTER TABLE ai_agent_channels ADD COLUMN processing_stats JSONB; -- Estatísticas de processamento
```

## 🎨 Interface do Usuário

### 1. **Inbox com Contexto de Agente**

#### Filtros Expandidos
- **Por Agente**: Mostrar conversas de agentes específicos
- **Status IA**: Ativas, Transferidas, Escaladas
- **Prioridade**: Baixa, Normal, Alta, Urgente
- **Canal**: WhatsApp, Instagram, Email, etc.

#### Indicadores Visuais
```typescript
interface ConversationIndicator {
  agentStatus: 'ai_handling' | 'human_handling' | 'escalated'
  agentName?: string
  agentAvatar?: string
  priority: 'low' | 'normal' | 'high' | 'urgent'
  escalationReason?: string
  lastActivity: Date
}
```

### 2. **Painel de Controle do Agente**

#### Status em Tempo Real
- Conversas ativas sendo processadas
- Estatísticas de performance
- Alertas de escalação

#### Configurações de Escalação
- Palavras-chave que disparam escalação
- Horários de funcionamento
- Limite de tentativas

### 3. **Chat Unificado**

#### Interface de Mensagem
- Indicador de origem (IA vs Humano)
- Metadados da IA (confiança, intenção)
- Opções de transferência

#### Ações Contextuais
- Transferir para humano
- Transferir para outro agente
- Marcar como resolvida
- Definir prioridade

## 🔄 Fluxo de Processamento

### 1. **Mensagem Recebida**
```
Mensagem → Canal → MessageProcessor → AgentRouter → AIAgent → Resposta
    ↓
ConversationManager → RealtimeSync → Inbox Update
```

### 2. **Escalação para Humano**
```
Mensagem → AgentRouter → shouldEscalateToHuman() → true
    ↓
ConversationManager → markAsAITransferred() → RealtimeSync → Inbox Update
    ↓
Notificação para Humano → Chat Interface
```

### 3. **Transferência de Volta para IA**
```
Humano → Transferir para IA → AgentRouter → findActiveAgent()
    ↓
ConversationManager → updateConversationStatus() → RealtimeSync
```

## 🚀 Benefícios da Integração

### 1. **Para o Usuário**
- Interface única para todas as conversas
- Visibilidade completa do status
- Controle total sobre agentes IA
- Experiência fluida e intuitiva

### 2. **Para o Negócio**
- Redução de carga de trabalho manual
- Melhor atendimento ao cliente
- Métricas detalhadas de performance
- Escalabilidade automática

### 3. **Para Desenvolvedores**
- Código modular e reutilizável
- Fácil manutenção e extensão
- Testes isolados por componente
- Documentação clara

## 🔧 Ferramentas MCP Disponíveis

### Supabase MCP
- **Operações de banco**: CRUD, queries complexas
- **Real-time**: Subscriptions, broadcasts
- **Migrations**: Schema updates, data migrations
- **Logs**: Debugging e monitoramento

### Browser Tools MCP
- **Testes**: Validação da interface
- **Screenshots**: Documentação visual
- **Auditoria**: Performance e acessibilidade

## 📈 Métricas e Analytics

### 1. **Métricas de Agente**
- Mensagens processadas por hora
- Taxa de escalação
- Tempo médio de resposta
- Satisfação do cliente

### 2. **Métricas de Conversa**
- Tempo de resolução
- Transferências por conversa
- Canais mais utilizados
- Picos de atividade

### 3. **Métricas de Sistema**
- Uptime dos agentes
- Latência de processamento
- Erros e exceções
- Performance geral

## 🔒 Segurança e Privacidade

### 1. **Controle de Acesso**
- RLS (Row Level Security) para todas as tabelas
- Permissões granulares por organização
- Auditoria de ações sensíveis

### 2. **Dados Sensíveis**
- Criptografia de credenciais
- Logs de acesso
- Retenção de dados configurável

### 3. **Conformidade**
- LGPD compliance
- Backup automático
- Recuperação de desastres

## 🧪 Estratégia de Testes

### 1. **Testes Unitários**
- MessageProcessor
- AgentRouter
- ConversationManager
- RealtimeSync

### 2. **Testes de Integração**
- Fluxo completo de mensagem
- Escalação automática
- Real-time updates
- Persistência de dados

### 3. **Testes E2E**
- Interface do usuário
- Fluxos de conversa
- Performance sob carga
- Compatibilidade cross-browser

## 📚 Próximos Passos

1. **Fase 1**: Implementar MessageProcessor e AgentRouter
2. **Fase 2**: Expandir ConversationManager e RealtimeSync
3. **Fase 3**: Atualizar interface do usuário
4. **Fase 4**: Implementar métricas e analytics
5. **Fase 5**: Testes e otimizações

---

*Este documento será atualizado conforme a implementação progride.*
