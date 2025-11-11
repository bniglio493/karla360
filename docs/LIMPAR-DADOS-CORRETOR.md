# 🧹 Limpar Dados do Módulo Corretor

Este documento explica como limpar **apenas os dados** do módulo Corretor, mantendo a estrutura do banco de dados intacta.

## ⚠️ ATENÇÃO

- **Este script APAGA TODOS OS DADOS** do módulo corretor (leads, mensagens, contatos, propriedades, etc.)
- **NÃO apaga**: `users`, `organizations`, `memberships` (estrutura do sistema)
- **Use apenas em ambiente de desenvolvimento/teste!**
- O script verifica automaticamente se há mais de 10 organizações e bloqueia a execução em produção

## 📋 O que será limpo

### Tabelas de dados do Corretor:
- ✅ `messages` - Todas as mensagens
- ✅ `leads` - Todos os leads
- ✅ `tasks` - Todas as tarefas
- ✅ `conversations` - Todas as conversas
- ✅ `contact_channels` - Canais de contato
- ✅ `properties` - Todas as propriedades
- ✅ `property_images` - Imagens de propriedades
- ✅ `property_views` - Visualizações de propriedades
- ✅ `showcases` - Vitrines
- ✅ `documents` - Documentos
- ✅ `calendar_events` - Eventos do calendário
- ✅ `contacts` - Contatos (exceto os vinculados a usuários)
- ✅ `ai_agents` - Agentes de IA
- ✅ `ai_agent_channels` - Canais dos agentes
- ✅ `reminders` - Lembretes
- ✅ `conversion_events` - Eventos de conversão
- ✅ `lead_status_history` - Histórico de status de leads
- ✅ `ai_action_logs` - Logs de ações da IA
- ✅ Dados de gamificação (sprints, tasks, goals, etc.)

### O que NÃO será limpo:
- ❌ `users` - Usuários do sistema
- ❌ `organizations` - Organizações
- ❌ `memberships` - Vínculos usuário-organização
- ❌ `subscription_types` - Tipos de assinatura
- ❌ Estrutura do banco (tabelas, colunas, triggers, funções)

## 🚀 Como usar

### Opção 1: Limpar apenas dados (mantém usuários)

```bash
npm run db:clear-corretor
```

### Opção 2: Limpar dados + usuários (começar do zero)

```bash
npm run db:clear-corretor-with-users
```

⚠️ **Diferença entre os scripts:**
- `db:clear-corretor`: Limpa dados mas **mantém usuários** e organizações
- `db:clear-corretor-with-users`: Limpa **TUDO** incluindo usuários (você precisará criar novo usuário)

### Opção 3: Via Supabase CLI

```bash
# Apenas dados
npx supabase db execute --local -f scripts/clear-corretor-data.sql

# Dados + usuários
npx supabase db execute --local -f scripts/clear-corretor-data-with-users.sql
```

### Opção 4: Via Migration

```bash
npx supabase migration up --local
```

### Opção 5: Via Supabase Dashboard

1. Abra o Supabase Dashboard
2. Vá em **SQL Editor**
3. Copie o conteúdo de `scripts/clear-corretor-data.sql`
4. Cole e execute o script

## ✅ Verificação de Segurança

O script inclui uma verificação automática que:
- Conta o número de organizações no banco
- Se houver mais de 10 organizações, **bloqueia a execução** e exibe erro
- Isso previne execução acidental em produção

## 📝 Exemplo de Uso

### Limpar apenas dados (mantém usuários)

```bash
# 1. Certifique-se de que está em ambiente local
npm run dev

# 2. Execute o script de limpeza
npm run db:clear-corretor

# 3. Verifique os logs
# Você verá mensagens como:
# ✅ Dados do módulo Corretor limpos com sucesso!
# 📋 Tabelas limpas: messages, leads, tasks, conversations, contacts, properties, ai_agents, etc.
# ✅ Estrutura do banco mantida intacta
# ✅ Users, organizations e memberships preservados
```

### Limpar dados + usuários (começar do zero)

```bash
# 1. Certifique-se de que está em ambiente local
npm run dev

# 2. Execute o script de limpeza completa
npm run db:clear-corretor-with-users

# 3. Verifique os logs
# Você verá mensagens como:
# ✅✅✅ Dados do módulo Corretor + USUÁRIOS limpos com sucesso!
# 👥 Usuários limpos: public.users e auth.users
# ✅ Organizations preservadas (mas sem dados)
# 
# 🔄 PRÓXIMOS PASSOS:
# 1. Crie um novo usuário via /auth/signup
# 2. O sistema criará automaticamente uma nova organização
# 3. Você pode começar testes limpos!

# 4. Crie um novo usuário
# Acesse http://localhost:3000/auth/signup e crie uma nova conta
```

## 🔄 Após a limpeza

### Se usou `db:clear-corretor` (mantém usuários):
1. ✅ Todas as tabelas estarão vazias (exceto users, organizations, memberships)
2. ✅ A estrutura do banco permanece intacta
3. ✅ Você pode fazer login com usuários existentes
4. ✅ Novos dados podem ser criados normalmente

### Se usou `db:clear-corretor-with-users` (limpa tudo):
1. ✅ Todas as tabelas estarão vazias (incluindo users)
2. ✅ A estrutura do banco permanece intacta
3. ✅ Organizations preservadas (mas sem dados)
4. ⚠️ **Você precisará criar um novo usuário** via `/auth/signup`
5. ✅ O sistema criará automaticamente uma nova organização para o novo usuário

## 🛡️ Segurança

- O script usa `TRUNCATE CASCADE` para garantir limpeza completa respeitando foreign keys
- Triggers são temporariamente desabilitados durante a limpeza
- Transação (`BEGIN/COMMIT`) garante atomicidade (tudo ou nada)
- Verificação de ambiente previne execução em produção

## 📁 Arquivos

### Limpar apenas dados:
- **Migration**: `supabase/migrations/20251106180000_clear_corretor_data.sql`
- **Script standalone**: `scripts/clear-corretor-data.sql`
- **Comando npm**: `package.json` → `"db:clear-corretor"`

### Limpar dados + usuários:
- **Migration**: `supabase/migrations/20251106190000_clear_corretor_data_with_users.sql`
- **Script standalone**: `scripts/clear-corretor-data-with-users.sql`
- **Comando npm**: `package.json` → `"db:clear-corretor-with-users"`

## ❓ Problemas Comuns

### Erro: "Muitas organizações detectadas"
- **Causa**: O script detectou mais de 10 organizações (possível ambiente de produção)
- **Solução**: Verifique se está em ambiente local. Se necessário, ajuste o limite no script.

### Erro: "relation does not exist"
- **Causa**: Alguma tabela referenciada não existe no banco
- **Solução**: O script usa `IF EXISTS` para tabelas opcionais. Verifique se as tabelas principais existem.

### Erro: "permission denied"
- **Causa**: Usuário do banco não tem permissão para TRUNCATE
- **Solução**: Execute como superuser ou ajuste permissões do usuário.

## 🔗 Ver também

- [Documentação Técnica - Criação de Leads](./TECNICO-CRIACAO-LEAD-AUTOMATICA.md)
- [Sistema Completo - Base](./Sistema-Karla360-Base.md)

