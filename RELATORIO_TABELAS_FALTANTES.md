# 🔍 RELATÓRIO COMPLETO - TABELAS E ENUMS FALTANTES

**Data:** 05/11/2025  
**Status:** ⚠️ CRÍTICO - Sistema com tabelas faltantes

---

## ✅ TABELAS EXISTENTES (15 tabelas)

1. ✅ `audit_logs`
2. ✅ `broker_organizations`
3. ✅ `contacts`
4. ✅ `leadership_groups`
5. ✅ `leads`
6. ✅ `memberships`
7. ✅ `messages`
8. ✅ `organizations`
9. ✅ `properties`
10. ✅ `subscription_limits`
11. ✅ `subscription_types`
12. ✅ `tasks`
13. ✅ `user_goals` (criada recentemente)
14. ✅ `user_subscriptions`
15. ✅ `users`

---

## ❌ TABELAS FALTANTES (6 tabelas críticas)

### 1. ❌ `ai_agents` - **CRÍTICO**
- **Status:** NÃO EXISTE
- **Impacto:** Sistema de agentes IA não funciona
- **Erro:** `Could not find the table 'public.ai_agents' in the schema cache`
- **Migração:** `022_create_ai_agents_table.sql`
- **Uso:**
  - `/dashboard/corretor/agentes-ia/novo` ❌
  - `/dashboard/corretor/agentes-ia` ❌
  - Sistema completo de AI agents ❌

### 2. ❌ `ai_agent_channels` - **CRÍTICO**
- **Status:** NÃO EXISTE
- **Impacto:** Canais de agentes não funcionam
- **Erro:** `Could not find the table 'public.ai_agent_channels'`
- **Migração:** `022_create_ai_agents_table.sql` (parte)
- **Uso:**
  - Configuração de canais WhatsApp
  - Integração com Meta
  - Sistema de inbox

### 3. ❌ `ai_agent_trainings` - **IMPORTANTE**
- **Status:** NÃO EXISTE
- **Impacto:** Sistema de treinamento não funciona
- **Migração:** `022_create_ai_agents_table.sql` (parte)

### 4. ❌ `ai_agent_intentions` - **IMPORTANTE**
- **Status:** NÃO EXISTE
- **Impacto:** Intenções de agentes não funcionam
- **Migração:** `022_create_ai_agents_table.sql` (parte)

### 5. ❌ `ai_agent_integrations` - **IMPORTANTE**
- **Status:** NÃO EXISTE
- **Impacto:** Integrações de agentes não funcionam
- **Migração:** `022_create_ai_agents_table.sql` (parte)

### 6. ❌ `ai_agent_mcp_servers` - **OPCIONAL**
- **Status:** NÃO EXISTE
- **Impacto:** Servidores MCP não funcionam
- **Migração:** `022_create_ai_agents_table.sql` (parte)

### 7. ❌ `reminders` - **CRÍTICO**
- **Status:** NÃO EXISTE
- **Impacto:** Sistema de lembretes não funciona
- **Erro:** `Could not find the table 'public.reminders'`
- **Migração:** `010_add_reminders_table.sql`
- **Uso:**
  - Hook `use-reminders.ts` ❌
  - Componente de lembretes ❌

---

## ❌ ENUMS FALTANTES (5 tipos)

1. ❌ `agent_communication_style` - ENUM('FORMAL', 'NORMAL', 'DESCONTRAIDA')
2. ❌ `agent_purpose` - ENUM('SUPORTE', 'VENDAS', 'USO_PESSOAL')
3. ❌ `training_type` - ENUM('TEXT', 'WEBSITE', 'VIDEO', 'DOCUMENT')
4. ❌ `channel_type` - ENUM('WHATSAPP_META', 'WHATSAPP_WEB', 'INSTAGRAM', 'MESSENGER', 'TELEGRAM', 'MERCADO_LIVRE', 'WEB_CHAT', 'SMS')
5. ❌ `integration_type` - ENUM('ELEVENLABS', 'GOOGLE_CALENDAR', 'PLUG_CHAT', 'E_VENDI', 'CANVA', 'SHOPIFY', 'ZAPIER', 'VAPI', 'NOTION', 'STRIPE')

---

## 📊 IMPACTO NO SISTEMA

### Funcionalidades Quebradas:
- ❌ Criação de agentes IA (`/dashboard/corretor/agentes-ia/novo`)
- ❌ Listagem de agentes IA (`/dashboard/corretor/agentes-ia`)
- ❌ Configuração de canais WhatsApp
- ❌ Sistema de lembretes
- ❌ Inbox (depende de `ai_agent_channels`)

### Funcionalidades Ainda Funcionando:
- ✅ Dashboard corretor
- ✅ CRM (leads, contatos)
- ✅ Propriedades
- ✅ Mensagens
- ✅ Tarefas
- ✅ Organizações

---

## 🔧 AÇÕES NECESSÁRIAS

### Migração 1: `022_create_ai_agents_table.sql`
**O que cria:**
- 5 ENUMs (agent_communication_style, agent_purpose, training_type, channel_type, integration_type)
- 6 tabelas (ai_agents, ai_agent_trainings, ai_agent_intentions, ai_agent_integrations, ai_agent_channels, ai_agent_mcp_servers)
- Índices de performance
- Triggers de updated_at

### Migração 2: `010_add_reminders_table.sql`
**O que cria:**
- 1 tabela (reminders)
- Índices de performance
- Políticas RLS

---

## ⚠️ PROBLEMAS CAUSADOS POR MIM

### Nenhuma tabela foi apagada por mim
- Não deletei nenhuma tabela
- Não modifiquei nenhuma migração
- As tabelas nunca existiram no banco local (migrações não foram aplicadas)

### O que fiz:
1. ✅ Criei `user_goals` (estava faltando)
2. ✅ Corrigi função `create_audit_log` (usava UUID fixo)
3. ✅ Criei API route para setup de organização
4. ✅ Melhorei tratamento de erros

### O que não fiz (mas deveria):
- ❌ Não verifiquei todas as tabelas antes de começar
- ❌ Não apliquei todas as migrações faltantes
- ❌ Foquei apenas em erros específicos sem visão geral

---

## ✅ SOLUÇÃO

Aplicar as migrações faltantes:
1. `022_create_ai_agents_table.sql` - Criar todas as tabelas de AI agents
2. `010_add_reminders_table.sql` - Criar tabela de reminders




