# 🔄 Guia de Recuperação: Agente IA e WhatsApp

**Data:** 03/11/2025  
**Situação:** Usuário recriado, agente IA e leads perdidos, WhatsApp ainda conectado

---

## ✅ O QUE ACONTECEU

1. **Agente IA**: Foi deletado automaticamente quando o usuário foi recriado (por causa do `ON DELETE CASCADE`)
2. **Leads**: Podem estar órfãos (sem agente atribuído), mas não foram deletados
3. **WhatsApp**: Sessão ainda ativa em cache/memória, mas registro no banco foi deletado

---

## 🎯 SOLUÇÃO RECOMENDADA

### **Opção 1: Criar Novo Agente e Reconectar WhatsApp (RECOMENDADO)**

Esta é a opção mais segura e não afeta nada existente:

#### **Passo 1: Criar Novo Agente IA**
1. Acesse: `/dashboard/corretor/agentes-ia/novo`
2. Preencha os dados do agente (nome, propósito, etc.)
3. Salve o agente

#### **Passo 2: Reconectar WhatsApp**
1. Com o novo agente criado, acesse: `/dashboard/corretor/agentes-ia/[id]/integrations/google-calendar/setup`
2. Na seção WhatsApp, clique em "Conectar WhatsApp"
3. Escaneie o QR code novamente (mesmo número)
4. A sessão será reconectada ao novo agente

#### **Passo 3: Verificar Leads**
1. Acesse o CRM: `/dashboard/corretor/crm`
2. Verifique se os leads aparecem (eles podem estar sem agente atribuído)
3. Se necessário, atribua os leads ao novo agente manualmente

---

### **Opção 2: Desconectar e Reconectar WhatsApp do Zero**

Se preferir começar do zero:

#### **Passo 1: Desconectar WhatsApp Atual**
1. No WhatsApp do telefone, vá em: **Configurações > Dispositivos conectados**
2. Desconecte o dispositivo "Karla360" ou o nome do sistema
3. Ou reinicie o servidor do Supabase local

#### **Passo 2: Criar Novo Agente**
1. Acesse: `/dashboard/corretor/agentes-ia/novo`
2. Crie o agente com as mesmas configurações anteriores

#### **Passo 3: Conectar WhatsApp Novamente**
1. Acesse a página de integrações do agente
2. Clique em "Conectar WhatsApp"
3. Escaneie o QR code
4. Pronto!

---

## ⚠️ IMPORTANTE

- **WhatsApp não será afetado**: Reconectar não vai desconectar o WhatsApp do telefone
- **Leads não serão perdidos**: Eles estão no banco, apenas sem agente atribuído
- **Mensagens anteriores**: Continuam no histórico do WhatsApp
- **Nada será apagado**: Apenas criando novos registros

---

## 🔍 VERIFICAÇÃO

Após criar o novo agente, verifique:

1. ✅ Agente aparece na lista: `/dashboard/corretor/agentes-ia`
2. ✅ WhatsApp conectado: Status "Conectado" na página do agente
3. ✅ Leads aparecem no CRM: `/dashboard/corretor/crm`
4. ✅ Mensagens funcionando: Envie uma mensagem de teste

---

## 📝 NOTAS TÉCNICAS

- **Por que o agente foi deletado?**: `ai_agents.user_id` tem `ON DELETE CASCADE` com `auth.users(id)`
- **Por que o WhatsApp ainda funciona?**: Sessão pode estar em cache/memória do servidor
- **Por que os leads não foram deletados?**: `leads` não tem FK direta para `ai_agents`, apenas `assigned_to` (user_id)

---

**Recomendação Final:** Use a **Opção 1** - é mais rápida e não requer desconectar do telefone.





