# 🚀 INÍCIO RÁPIDO - Karla360

**Última atualização:** 22/10/2024

---

## ⚡ INICIAR O SISTEMA (Diariamente)

### **1. Iniciar Supabase:**
```bash
npx supabase start
```

### **2. Iniciar Next.js:**
```bash
npm run dev
```

### **3. Acessar:**
```
http://localhost:3000
```

---

## 👤 CREDENCIAIS DE TESTE

### **Usuário ADMIN:**
```
Email: demo@fokus360.com
Senha: senha123
```

**OU**

```
Email: corretor@teste.com
Senha: senha123
```

---

## 🛑 PARAR O SISTEMA

### **1. Parar Next.js:**
- Pressione `Ctrl + C` no terminal

### **2. Parar Supabase:**
```bash
npx supabase stop
```

---

## 🔍 VERIFICAR SERVIÇOS

### **Supabase:**
```bash
npx supabase status
```

### **Next.js:**
Acesse: http://localhost:3000

---

## 📊 FUNCIONALIDADES PRINCIPAIS

1. ✅ **Login/Signup** - `/auth/signin` ou `/auth/signup`
2. ✅ **Dashboard** - `/dashboard`
3. ✅ **Agentes IA** - `/dashboard/corretor/agentes-ia`
4. ✅ **Inbox** - `/dashboard/corretor/inbox`
5. ✅ **WhatsApp** - Integração configurada

---

## 🆘 PROBLEMAS COMUNS

### **Porta 3000 em uso:**
```bash
# Matar processo na porta 3000
lsof -ti:3000 | xargs kill -9

# Ou usar porta alternativa
npm run dev
```

### **Supabase não inicia:**
```bash
npx supabase stop
npx supabase start
```

### **Erro de migrations:**
```bash
npx supabase db reset
```

---

## 📚 DOCUMENTAÇÃO COMPLETA

- **Setup Inicial:** Ver `QUICK_SETUP.md`
- **Documentação Antiga:** Ver `docs/archive-2024-10-22/`
- **Relatórios:** Ver `RELATORIO_DIAGNOSTICO.md`

---

## 🎯 PRÓXIMOS PASSOS

1. Fazer login com usuário ADMIN
2. Criar um Agente IA
3. Configurar WhatsApp (se necessário)
4. Começar a desenvolver!

---

**Precisa de ajuda?** Verifique a documentação em `docs/` ou pergunte! 🤝

