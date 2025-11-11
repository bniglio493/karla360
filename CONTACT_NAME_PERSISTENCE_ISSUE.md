# Problema: contact_name some ao trocar de menu

## Diagnóstico

### Logs do Console:
```
✅ Encontrou contact_name para 554899000858 : Bruno Angelo Niglio
❌ SEM contact_name para 554899000858
```

### Causa Identificada:
As mensagens que vêm do `messageStore` global **NÃO têm** `contact_name`. 

O store global do Next.js perde dados após:
- Restart do servidor
- Hot reload
- Troca de menu (que causa remontagem de componentes)

### Fluxo Atual:

1. **Baileys recebe** pushName → ✅
2. **ws-bot envia** contact_name → ✅
3. **broadcast recebe** contact_name → ✅
4. **messageStore SALVA** → ❌ **PERDE ao recarregar**
5. **useInboxRealtime** carrega do store vazio → ❌ **SEM contact_name**

### Solução Necessária:

O problema está no `messageStore.ts` que usa `global.__messageStore`, que NÃO persiste entre restarts.

**Opções:**
1. Persistir no localStorage do cliente
2. Persistir no Supabase
3. Buscar contact_name de outra fonte (Baileys, Supabase contacts)

### Solução Rápida Implementada:

Adicionar um localStorage do cliente para preservar `contact_name` entre sessões:

```typescript
// Ao receber mensagem com contact_name, salvar no localStorage
// Ao carregar do store, recuperar contact_name do localStorage
```

