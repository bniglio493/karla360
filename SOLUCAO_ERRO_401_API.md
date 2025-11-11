# 🔧 Solução: Erro 401 na API Documents

## 🐛 Problema
Erro `401 Unauthorized` ao acessar `/api/documents`.

## ✅ Solução Simples

### Opção 1: Fazer Login Novamente
1. Vá para: `http://localhost:3000/auth/signin`
2. Faça login com suas credenciais
3. Depois retorne para: `http://localhost:3000/dashboard/corretor/documents`

### Opção 2: Limpar Cookies e Fazer Login
1. Abra o DevTools (F12)
2. Vá na aba **Application** (ou **Armazenamento** em português)
3. Clique em **Cookies** → `http://localhost:3000`
4. Delete TODOS os cookies (especialmente os que começam com `sb-`)
5. Recarregue a página (F5)
6. Faça login novamente

### Opção 3: Usar Modo Anônimo
1. Abra uma aba anônima (Ctrl+Shift+N / Cmd+Shift+N)
2. Acesse: `http://localhost:3000/auth/signin`
3. Faça login

---

## 🔍 Por Que Isso Acontece?

A API de documentos precisa de **autenticação** (usuário logado). 

Se você vê o erro `401`, significa que:
- A sessão expirou
- Os cookies de autenticação foram limpos
- Você nunca fez login nesta sessão

---

## 🎯 Teste Depois do Login

Depois de fazer login, a página de documentos deve funcionar normalmente:
- ✅ Listar documentos (mesmo que vazia)
- ✅ Fazer upload de arquivos
- ✅ Usar todos os filtros
- ✅ Sem erros 401

---

## 📝 Verificação

Se ainda tiver erro 401 **depois** de fazer login, me avise e vou investigar mais!
