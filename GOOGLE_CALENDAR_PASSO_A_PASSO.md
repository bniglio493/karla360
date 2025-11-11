# 🚀 GOOGLE CALENDAR - PASSO A PASSO

## ✅ **FLUXO CORRETO DE CONFIGURAÇÃO:**

### **1️⃣ ABRIR O AGENTE**
```
http://localhost:3000/dashboard/corretor/agentes-ia/97f660bf-3579-4478-9d14-ec77804ed8ec
```

### **2️⃣ IR PARA ABA "INTEGRAÇÕES"**
- Clique na aba "Integrações" no menu do agente

### **3️⃣ GOOGLE CALENDAR**
- Procure o card "Google Calendar"
- Clique no botão **"CONFIGURAR INTEGRAÇÃO"**

### **4️⃣ MODAL APARECE**
- Modal bonita aparece com ícone do Google Calendar
- Título: "Conectar Google Calendar"
- Descrição explicando o que vai acontecer

### **5️⃣ CONECTAR COM GOOGLE**
- Clique no botão azul **"Conectar com Google"**
- Você será redirecionado para o Google

### **6️⃣ AUTORIZAR NO GOOGLE**
- O Google vai pedir para você fazer login (se não estiver logado)
- Vai mostrar as permissões que o app precisa:
  - Ver e editar eventos no Google Calendar
  - Ver configurações do calendário
- Clique em **"Permitir"** ou **"Autorizar"**

### **7️⃣ CONFIGURAÇÃO AUTOMÁTICA**
Após autorizar, você será redirecionado automaticamente para:

#### **PASSO 1: SOBRE SUA AGENDA**
- **Selecione a agenda:** Lista com todos os seus calendários do Google
- **Nome da agenda:** Digite um nome (ex: "Bruno Angelo")
  - Este nome é usado pela IA para dar contexto
- Clique em **"Continuar"**

#### **PASSO 2: SEUS HORÁRIOS**
- **Sempre aberto:** Toggle para permitir agendamento 24/7
  - OU
- **Horários personalizados:**
  - Selecione os dias da semana (Seg, Ter, Qua, etc)
  - Configure horário de início e fim para cada dia
  - Ex: Segunda a Sexta, 08:00 - 18:00
- Clique em **"Continuar"**

### **8️⃣ SUCESSO! ✅**
- Modal de sucesso aparece
- Você volta para a aba "Integrações"
- Google Calendar agora mostra **"ATIVO"** com ícone verde ✅

---

## 🎯 **STATUS DA INTEGRAÇÃO:**

### **ANTES DE CONFIGURAR:**
```
❌ Google Calendar - INATIVO
   Botão: "CONFIGURAR INTEGRAÇÃO"
```

### **DEPOIS DE CONFIGURAR:**
```
✅ Google Calendar - ATIVO
   Calendário: Bruno Angelo (principal)
   Horários: Segunda a Sexta, 08:00 - 18:00
   Botão: "DESCONECTAR"
```

---

## 🔧 **TROUBLESHOOTING:**

### **Erro: "Você precisa autorizar o Google Calendar primeiro"**
- **Causa:** Você tentou acessar a página de configuração diretamente
- **Solução:** Volte para o agente e siga o fluxo do passo 1

### **Erro: "access_denied" (403)**
- **Causa:** Seu email não está autorizado como usuário de teste
- **Solução:** 
  1. Acesse: https://console.cloud.google.com
  2. Vá em "APIs & Services" → "OAuth consent screen"
  3. Em "Test users", clique em "+ ADD USERS"
  4. Adicione seu email
  5. Salve e tente novamente

### **Erro: "Failed to fetch calendars"**
- **Causa:** A autorização não foi concluída corretamente
- **Solução:**
  1. Volte para Integrações
  2. Se o Google Calendar estiver ativo, clique em "DESCONECTAR"
  3. Comece o processo novamente do passo 1

---

## 🎨 **VISUAL DA PÁGINA DE CONFIGURAÇÃO:**

### **Steps no Topo:**
```
[1] Agenda  ─────  [2] Horários de atendimento
 🔵 Azul           ⚪ Cinza
```

### **Passo 1 - Card Azul:**
- Header azul com ícone de calendário
- Dropdown para selecionar calendário
- Input para nome da agenda
- Botão "Continuar" azul

### **Passo 2 - Card Azul:**
- Header azul com ícone de relógio
- Toggle "Sempre aberto"
- Botões dos dias da semana (Seg, Ter, Qua...)
- Inputs de horário para cada dia selecionado
- Botões "Voltar" e "Continuar"

---

## ✅ **CHECKLIST DE SUCESSO:**

- [ ] Abri o agente
- [ ] Fui para aba "Integrações"
- [ ] Cliquei em "CONFIGURAR INTEGRAÇÃO"
- [ ] Modal apareceu
- [ ] Cliquei em "Conectar com Google"
- [ ] Autorizei no Google
- [ ] Selecionei o calendário
- [ ] Defini o nome
- [ ] Configurei os horários
- [ ] Google Calendar está ATIVO ✅

---

**Sistema funcionando perfeitamente! Basta seguir o fluxo! 🚀**

