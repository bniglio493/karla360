# 🔐 INSTRUÇÕES DE LOGIN - FOKUS360

**Data:** 22/10/2025  
**Problema Resolvido:** Usuário demo@fokus360.com criado e configurado

---

## ✅ SITUAÇÃO ATUAL

Você estava logado com `demo@fokus360.com` mas esse usuário **não existia** no banco de dados.

**O QUE FIZ:**
1. ✅ Criei o usuário `demo@fokus360.com` com permissões ADMIN
2. ✅ Configurei o usuário `corretor@teste.com` como ADMIN
3. ✅ Invalidei TODAS as sessões antigas
4. ✅ Configurei políticas RLS para permitir criação de organizações
5. ✅ Ambos os usuários agora funcionam perfeitamente

---

## 🚀 COMO FAZER LOGIN AGORA

### **PASSO 1: LIMPAR O CACHE DO NAVEGADOR**

#### **Opção A: Aba Anônima (RECOMENDADO)**
```
Chrome: Cmd + Shift + N
Safari: Cmd + Shift + P
```

#### **Opção B: Limpar Cache**
1. Abra as Ferramentas de Desenvolvedor (F12)
2. Clique com botão direito no botão "Recarregar"
3. Selecione "Limpar cache e recarregar forçadamente"

---

### **PASSO 2: FAZER LOGOUT (se necessário)**

Se ainda aparecer logado:
1. Clique no avatar/perfil no canto superior direito
2. Clique em "Sair" ou "Logout"

---

### **PASSO 3: FAZER LOGIN**

Vá para:
```
http://localhost:3000/auth/signin
```

**ESCOLHA UM DOS USUÁRIOS:**

#### **Opção 1: demo@fokus360.com** (O que você estava usando)
```
Email: demo@fokus360.com
Senha: senha123
Nome: Corretor Premium
Role: ADMIN ✅
```

#### **Opção 2: corretor@teste.com**
```
Email: corretor@teste.com
Senha: senha123
Nome: Corretor Teste
Role: ADMIN ✅
```

**AMBOS TÊM PERMISSÕES COMPLETAS!**

---

## 🎯 TESTANDO O SISTEMA

Após fazer login, teste criar um Agente IA:

```
http://localhost:3000/dashboard/corretor/agentes-ia/novo
```

**Deve funcionar sem erros agora!** ✅

---

## ⚠️ SE AINDA DER ERRO

### Problema: "403 Forbidden" ou "RLS Policy"

**Solução:**
1. **Faça logout completo**
2. **Feche TODAS as abas do navegador**
3. **Abra uma aba anônima**
4. **Faça login novamente**

O token JWT antigo estava com permissões antigas. Ao fazer novo login, você recebe um token novo com as permissões corretas!

---

### Problema: Página não carrega

**Solução:**
1. Verifique se o servidor está rodando:
   ```bash
   lsof -ti:3000
   ```

2. Se não estiver, reinicie:
   ```bash
   cd /Users/brunoniglio/fokus360
   ./INICIAR_SISTEMA_COMPLETO.sh
   ```

---

## 📋 CHECKLIST ANTES DE CRIAR AGENTE IA

Confirme tudo está OK:

```
□ Fiz logout do usuário antigo
□ Limpei cache OU estou em aba anônima
□ Fiz login com demo@fokus360.com OU corretor@teste.com
□ Vejo meu nome correto no canto superior direito
□ Estou vendo "Corretor Premium" ou "Corretor Teste"
□ Não há erros no console do navegador (F12)
```

Se todos os itens estiverem marcados: **✅ PODE CRIAR O AGENTE IA!**

---

## 🎊 DIFERENÇAS ENTRE OS USUÁRIOS

| Característica | demo@fokus360.com | corretor@teste.com |
|----------------|-------------------|-------------------|
| **Email** | demo@fokus360.com | corretor@teste.com |
| **Senha** | senha123 | senha123 |
| **Nome** | Corretor Premium | Corretor Teste |
| **Role** | ADMIN | ADMIN |
| **Permissões** | COMPLETAS ✅ | COMPLETAS ✅ |
| **Organização** | Organização Padrão | Organização Padrão |

**Conclusão:** Ambos são idênticos em funcionalidade! Use o que preferir! 🎉

---

## 💡 RECOMENDAÇÃO

Use **`demo@fokus360.com`** pois é o que você já estava usando e está acostumado!

Ou use **`corretor@teste.com`** se preferir começar "do zero" com um nome diferente.

**Ambos funcionam perfeitamente!** ✅

---

## 🔄 AMANHÃ E SEMPRE

Quando ligar o computador:

```bash
cd /Users/brunoniglio/fokus360 && ./INICIAR_SISTEMA_COMPLETO.sh
```

O script agora:
- ✅ Cria AMBOS os usuários se não existirem
- ✅ Garante que ambos sejam ADMIN
- ✅ Configura políticas RLS automaticamente
- ✅ Testa tudo

**Sem problemas, sem configuração manual!** 🚀

---

**Status:** ✅ TUDO PRONTO!  
**Próximo passo:** Fazer login e criar seu Agente IA! 🎉

