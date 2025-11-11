# 🎯 GUIA DIÁRIO - COMO USAR O SISTEMA TODO DIA

## ✨ SUPER SIMPLES - APENAS 3 COMANDOS!

---

## 📅 QUANDO LIGAR O COMPUTADOR

### **PASSO 1: Abrir o Terminal**

1. Abra o **Terminal** no Mac
2. Digite este comando e pressione ENTER:

```bash
cd /Users/brunoniglio/fokus360
```

---

### **PASSO 2: Iniciar o Sistema**

Digite este comando e pressione ENTER:

```bash
./INICIAR_DIARIO.sh
```

**Pronto! 🎉** O sistema vai:
- ✅ Verificar se o Supabase está rodando
- ✅ Iniciar o Supabase se necessário  
- ✅ Limpar processos antigos
- ✅ Iniciar o Next.js
- ✅ Mostrar as URLs para você acessar

**Tempo:** ~10-15 segundos

---

## 🌐 DEPOIS QUE INICIAR

### URLs que você pode acessar:

#### Aplicação Principal:
```
http://localhost:3000
```
*(Se não abrir, tente: http://localhost:3001)*

#### Login:
```
http://localhost:3000/auth/signin
```

**Usuário de Teste (ADMIN):**
- Email: `corretor@teste.com`
- Senha: `senha123`
- Role: `ADMIN` (permissões completas)

#### Painel Admin do Supabase:
```
http://127.0.0.1:54323
```

---

## 🔍 SE QUISER VERIFICAR SE ESTÁ TUDO OK

Digite:

```bash
./verificar-sistema.sh
```

Isso vai mostrar:
- ✅ Se o Supabase está rodando
- ✅ Se o Next.js está rodando
- ✅ As URLs disponíveis
- ✅ Teste rápido de conexão

---

## 🛑 QUANDO TERMINAR O DIA (DESLIGAR)

Digite:

```bash
./parar-sistema.sh
```

Isso vai:
- ✅ Parar o Next.js
- ✅ Parar o Supabase
- ✅ Liberar memória do computador

**Ou simplesmente desligue o computador** que não tem problema!

---

## ⚠️ PROBLEMAS COMUNS E SOLUÇÕES

### Problema 1: "Permission denied"

**Solução:**
```bash
chmod +x INICIAR_DIARIO.sh parar-sistema.sh verificar-sistema.sh
```

---

### Problema 2: Página não abre (404)

**Soluções na ordem:**

**A) Tente a porta 3001:**
```
http://localhost:3001/auth/signin
```

**B) Se não funcionar, reinicie:**
```bash
./parar-sistema.sh
./INICIAR_DIARIO.sh
```

**C) Se ainda não funcionar:**
```bash
cd /Users/brunoniglio/fokus360
rm -rf .next
./INICIAR_DIARIO.sh
```

---

### Problema 3: "Port already in use"

**Solução:**
```bash
# Matar processos na porta
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9

# Iniciar novamente
./INICIAR_DIARIO.sh
```

---

### Problema 4: Supabase não inicia

**Solução:**
```bash
# Parar tudo
npx supabase stop

# Esperar 5 segundos

# Iniciar novamente
npx supabase start
```

---

## 📱 RESUMO VISUAL DOS COMANDOS

```
┌─────────────────────────────────────┐
│  LIGAR O COMPUTADOR                 │
└─────────────────────────────────────┘
           ⬇️
┌─────────────────────────────────────┐
│  cd /Users/brunoniglio/fokus360     │
│  ./INICIAR_DIARIO.sh                │
└─────────────────────────────────────┘
           ⬇️
┌─────────────────────────────────────┐
│  Aguardar 10 segundos               │
└─────────────────────────────────────┘
           ⬇️
┌─────────────────────────────────────┐
│  Abrir: http://localhost:3000       │
│  Fazer Login                        │
└─────────────────────────────────────┘
           ⬇️
┌─────────────────────────────────────┐
│  DESENVOLVER! 🎉                    │
└─────────────────────────────────────┘
           ⬇️
┌─────────────────────────────────────┐
│  QUANDO TERMINAR                    │
│  ./parar-sistema.sh                 │
└─────────────────────────────────────┘
```

---

## 💡 DICAS IMPORTANTES

### ✅ FAÇA:
- ✅ Use `./INICIAR_DIARIO.sh` todo dia ao ligar
- ✅ Use `./verificar-sistema.sh` se tiver dúvida se está rodando
- ✅ Use `./parar-sistema.sh` ao terminar (opcional)

### ❌ NÃO FAÇA:
- ❌ Não rode `npm run dev` manualmente
- ❌ Não inicie o Supabase manualmente
- ❌ Não tente usar várias portas ao mesmo tempo

---

## 🎓 ENTENDENDO O QUE ACONTECE

### O que o script faz?

1. **Verifica Supabase:** 
   - Se não estiver rodando, inicia
   - Se já estiver rodando, não faz nada

2. **Limpa processos antigos:**
   - Remove Next.js antigos que podem estar travados

3. **Inicia Next.js:**
   - Remove cache antigo (`.next`)
   - Inicia servidor fresco
   - Aguarda ficar pronto

4. **Mostra URLs:**
   - Para você acessar direto

---

## 📞 SE NADA FUNCIONAR

### Opção 1: Reiniciar tudo do zero

```bash
# Parar tudo
./parar-sistema.sh

# Aguardar 10 segundos

# Limpar cache
rm -rf .next

# Reiniciar Supabase
npx supabase stop
npx supabase start

# Iniciar sistema
./INICIAR_DIARIO.sh
```

### Opção 2: Usar rotas alternativas

Em vez de `http://localhost:3000/`, tente:

- ✅ http://localhost:3000/auth/signin
- ✅ http://localhost:3000/dashboard
- ✅ http://localhost:3000/test-route
- ✅ http://localhost:3001/auth/signin

---

## 🎯 ROTINA IDEAL DO DIA

```
09:00 - Ligar computador
09:01 - cd /Users/brunoniglio/fokus360
09:01 - ./INICIAR_DIARIO.sh
09:02 - Aguardar mensagem "SISTEMA PRONTO"
09:02 - Abrir http://localhost:3000/auth/signin
09:03 - Fazer login e DESENVOLVER!

18:00 - ./parar-sistema.sh (opcional)
18:00 - Desligar computador
```

---

## ✅ CHECKLIST DIÁRIO

Antes de começar a desenvolver, confirme:

```
□ Executei ./INICIAR_DIARIO.sh
□ Vi a mensagem "SISTEMA PRONTO PARA USAR!"
□ http://localhost:3000 ou :3001 está acessível
□ Consegui fazer login
□ Supabase Studio abre em http://127.0.0.1:54323
```

Se todos os ítens estiverem marcados: **🎉 PODE DESENVOLVER!**

---

## 🔄 ATALHOS RÁPIDOS

Crie esses aliases no seu terminal para facilitar:

```bash
# Adicionar ao ~/.zshrc ou ~/.bashrc

alias fokus-start='cd /Users/brunoniglio/fokus360 && ./INICIAR_DIARIO.sh'
alias fokus-stop='cd /Users/brunoniglio/fokus360 && ./parar-sistema.sh'
alias fokus-status='cd /Users/brunoniglio/fokus360 && ./verificar-sistema.sh'
```

Depois, basta digitar:
- `fokus-start` → Inicia tudo
- `fokus-stop` → Para tudo
- `fokus-status` → Verifica status

---

📅 **Criado em:** 22/10/2025  
🎯 **Objetivo:** Facilitar seu dia a dia!  
💡 **Lembre-se:** Use sempre `./INICIAR_DIARIO.sh` ao começar!

