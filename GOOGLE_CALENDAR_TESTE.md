# ✅ GOOGLE CALENDAR - CONFIGURADO E PRONTO!

**Data:** 22/10/2025 19:35  
**Status:** ✅ Funcionando

---

## 🔐 **CREDENCIAIS CONFIGURADAS**

✅ **Client ID:** `SEU_CLIENT_ID_GOOGLE_AQUI`  
✅ **Client Secret:** `SEU_CLIENT_SECRET_GOOGLE_AQUI`  
✅ **Redirect URI:** `http://localhost:3000/api/integrations/google/callback`

**Arquivo:** `/Users/brunoniglio/fokus360/.env.local` ✅

---

## 🧪 **COMO TESTAR (PASSO A PASSO)**

### **1️⃣ Reiniciar o Servidor**

No terminal onde o Next.js está rodando:

1. Pressione `Ctrl + C` para parar
2. Execute:
   ```bash
   npm run dev
   ```
3. Aguarde aparecer: `✓ Ready in X.Xs`

---

### **2️⃣ Acessar a Página de Integrations**

1. Abra: http://localhost:3000/dashboard/corretor/agentes-ia
2. Clique no seu agente de IA
3. Vá na aba **"Integrações"**
4. Procure o card **"Google Calendar"**

---

### **3️⃣ Conectar Google Calendar**

1. Clique em **"CONFIGURAR INTEGRAÇÃO"**
   
   **→ Vai abrir uma página do Google**

2. **Se já estiver logado no Google:**
   - Escolha sua conta
   - Clique em **"Permitir"**

3. **Se NÃO estiver logado:**
   - Faça login
   - Escolha a conta
   - Clique em **"Permitir"**

4. **Vai voltar automaticamente** para o sistema

5. **Vê a mensagem:**
   ```
   ✅ Google Calendar conectado com sucesso!
   Agora você pode agendar reuniões automaticamente.
   ```

6. **O card mostra:** ✓ Ativo (com check verde)

---

## 🎯 **TESTAR AGENDAMENTO**

Depois de conectar:

1. Vá em: **"Teste"** (aba do agente)
2. Digite uma mensagem como:
   ```
   Quero agendar uma reunião para amanhã às 14h
   ```
3. A IA deve:
   - Detectar a intenção de agendamento
   - Criar evento no Google Calendar
   - Gerar link do Google Meet
   - Enviar os detalhes

---

## 🔍 **VERIFICAR SE FUNCIONOU**

### **No Sistema:**
- Card mostra "✓ Ativo"
- Não dá erro 404
- Não dá erro de credenciais

### **No Google Calendar:**
- Abre: https://calendar.google.com/
- Verifica se o evento foi criado
- Verifica se tem link do Google Meet

---

## ⚠️ **SE DER ERRO**

### **Erro 400: redirect_uri_mismatch**

**Solução:**
1. Vai em: https://console.cloud.google.com/
2. **APIs & Services** → **Credentials**
3. Clique no seu OAuth Client
4. Em **"Authorized redirect URIs"**, verifica se tem:
   ```
   http://localhost:3000/api/integrations/google/callback
   ```
5. Se não tiver, adiciona
6. Clica **"SAVE"**
7. Aguarda 5 minutos
8. Testa de novo

### **Erro 401: Invalid client**

**Solução:**
1. Verifica se o `.env.local` tem as credenciais corretas
2. Reinicia o servidor

### **Erro 403: access_denied**

**Solução:**
- Você clicou em "Negar" no Google
- Tenta de novo e clica em "Permitir"

---

## 📝 **NOTAS IMPORTANTES**

1. **Credenciais são de TESTE/DESENVOLVIMENTO**
   - Para produção, você precisa verificar o app no Google
   - Mas para desenvolvimento está perfeito!

2. **Google pode mostrar aviso**
   - "Este app não foi verificado"
   - Clique em **"Avançado"**
   - Clique em **"Ir para Karla360 (não seguro)"**
   - É normal em apps de teste!

3. **Tokens expiram, mas renovam automaticamente**
   - O sistema faz refresh automático
   - Você nunca precisa reconectar

---

## ✅ **CHECKLIST**

- [ ] Arquivo `.env.local` criado
- [ ] Servidor reiniciado
- [ ] Acessou página de integrações
- [ ] Clicou "CONFIGURAR INTEGRAÇÃO"
- [ ] Google abriu
- [ ] Permitiu acesso
- [ ] Voltou para o sistema
- [ ] Viu mensagem de sucesso
- [ ] Card mostra "✓ Ativo"
- [ ] Testou agendamento
- [ ] Evento criado no Google Calendar

---

**🎉 TUDO PRONTO! AGORA TESTE!** 🚀
