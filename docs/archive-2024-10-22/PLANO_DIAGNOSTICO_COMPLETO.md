# 🔍 PLANO DE DIAGNÓSTICO COMPLETO DO SISTEMA

**Data:** 22/10/2024  
**Objetivo:** Identificar problemas e estabilizar o sistema sem criar nada novo

---

## 📋 CHECKLIST DE VERIFICAÇÃO

### 1️⃣ **ESTADO DO CÓDIGO**
- [ ] Verificar status do Git (arquivos modificados)
- [ ] Comparar com último commit funcional (3ef2689)
- [ ] Identificar arquivos alterados que não foram commitados
- [ ] Listar arquivos novos criados hoje

### 2️⃣ **BANCO DE DADOS**
- [ ] Verificar todas as tabelas existem
- [ ] Verificar integridade do schema
- [ ] Verificar RLS policies em todas as tabelas críticas:
  - `organizations`
  - `organization_settings`
  - `users`
  - `memberships`
  - `ai_agents`
  - `contacts`
  - `leads`
  - `conversations`
  - `messages`
- [ ] Verificar triggers ativos
- [ ] Verificar functions/procedures
- [ ] Verificar foreign keys e constraints

### 3️⃣ **USUÁRIOS E AUTENTICAÇÃO**
- [ ] Listar todos os usuários em `auth.users`
- [ ] Verificar correspondência com `public.users`
- [ ] Verificar roles em `memberships`
- [ ] Verificar sessões ativas
- [ ] Verificar se há usuários órfãos

### 4️⃣ **CONFIGURAÇÕES**
- [ ] Verificar `.env.local` está configurado
- [ ] Verificar todas as variáveis de ambiente necessárias
- [ ] Verificar `supabase/config.toml`
- [ ] Verificar portas não estão em conflito

### 5️⃣ **SERVIÇOS**
- [ ] Verificar Supabase está rodando
- [ ] Verificar Next.js está rodando
- [ ] Verificar porta correta (3000 vs 3001)
- [ ] Verificar logs de erro

### 6️⃣ **MIGRATIONS**
- [ ] Listar todas as migrations aplicadas
- [ ] Verificar se há migrations pendentes
- [ ] Verificar se há migrations duplicadas
- [ ] Verificar order das migrations

### 7️⃣ **FUNCIONALIDADES PRINCIPAIS**
- [ ] Login/Signup funciona
- [ ] Criação de organizações funciona
- [ ] Criação de agentes IA funciona
- [ ] WhatsApp integration funciona
- [ ] Inbox funciona
- [ ] Dashboard carrega sem erros

### 8️⃣ **ARQUIVOS DE DOCUMENTAÇÃO CRIADOS HOJE**
- [ ] Identificar todos os .md criados hoje
- [ ] Identificar todos os .sh criados hoje
- [ ] Avaliar se podem ser removidos ou consolidados

---

## 🎯 PROBLEMAS CONHECIDOS A VERIFICAR

### **Problema 1: RLS**
- Status atual: DESABILITADO em `organizations`
- Verificar: Se deveria estar habilitado ou não
- Decisão: Manter como estava ontem (DESABILITADO)

### **Problema 2: Coluna updated_by**
- Status atual: NULLABLE com DEFAULT auth.uid()
- Verificar: Se todas as tabelas têm isso correto
- Decisão: Manter ou reverter

### **Problema 3: Usuários de teste**
- corretor@teste.com: Criado hoje
- demo@fokus360.com: Criado hoje
- Verificar: Se devem existir ou remover

### **Problema 4: Bypass de autenticação**
- layout.tsx: Tem bypass para rotas públicas
- Verificar: Se está correto ou causando problemas

### **Problema 5: Watchpack EMFILE**
- Next.js: Muitos arquivos sendo monitorados
- Verificar: Se .watchmanconfig está funcionando
- Decisão: Manter ou ajustar

---

## 📊 AÇÕES APÓS DIAGNÓSTICO

### **Se encontrar problemas:**
1. Listar todos os problemas encontrados
2. Priorizar por criticidade
3. Apresentar plano de correção
4. Executar APENAS correções necessárias
5. NÃO criar nada novo

### **Se não encontrar problemas:**
1. Confirmar que sistema está estável
2. Documentar estado atual
3. Criar guia de uso simples

---

## ✅ CRITÉRIOS DE SUCESSO

Um sistema é considerado **ESTÁVEL** quando:

1. ✅ Login funciona sem erros
2. ✅ Criação de organização funciona
3. ✅ Criação de agente IA funciona
4. ✅ Dashboard carrega sem erros 500/403
5. ✅ Banco de dados íntegro
6. ✅ Sem arquivos modificados não commitados (código limpo)
7. ✅ Apenas funcionalidades que existiam ontem

---

## 🚫 O QUE NÃO FAZER

- ❌ Criar novas funcionalidades
- ❌ Criar novos scripts
- ❌ Criar nova documentação (exceto este diagnóstico)
- ❌ Alterar código funcional
- ❌ Adicionar novas dependências
- ❌ Modificar migrations antigas
- ❌ Criar novos usuários de teste

---

## 📝 PRÓXIMOS PASSOS

1. Executar diagnóstico completo
2. Gerar relatório de problemas encontrados
3. Apresentar plano de ação
4. Aguardar aprovação antes de executar correções
5. Executar apenas correções aprovadas

---

**IMPORTANTE:** Nenhuma ação será tomada até completar o diagnóstico e apresentar os resultados!

