# 🧪 Como Testar o Trigger V2 - GUIA SIMPLES

## ✅ O QUE FOI FEITO

O Trigger V2 foi criado e será aplicado **AUTOMATICAMENTE** quando o sistema iniciar.

## 📱 COMO TESTAR (3 PASSOS SIMPLES)

### PASSO 1: Aplicar o Trigger V2

**Opção A - Automático (Recomendado):**
- O trigger será aplicado automaticamente quando você acessar qualquer página do sistema
- O componente `StartupHealthCheck` aplica automaticamente

**Opção B - Manual (se necessário):**
- Abra no navegador: `http://localhost:3000/api/admin/startup-fix`
- Você verá: `{"success": true, "fixes": ["✅ Trigger V2 de leads aplicado..."]}`

### PASSO 2: Enviar Mensagem no WhatsApp

1. Envie uma mensagem no WhatsApp para o número conectado ao WS-Bot
2. Aguarde 2-3 segundos

### PASSO 3: Verificar o CRM

1. Acesse: `http://localhost:3000/dashboard/corretor/crm`
2. O lead deve aparecer automaticamente na etapa "new" ou "new_ai"

## 🔍 VERIFICAR SE FUNCIONOU

### No Console do Navegador (F12):
Procure por:
```
✅ [INGEST] Mensagem inserida com sucesso
```

### No Terminal do Next.js:
Procure por:
```
✅ [INGEST] Mensagem inserida com sucesso
⏳ [INGEST] Aguardando trigger executar...
```

### No CRM:
- Deve aparecer um novo lead com:
  - Nome do contato
  - Telefone WhatsApp
  - Pipeline stage: "new" ou "new_ai"

## ❌ Se NÃO funcionar

### Verificar se o trigger está aplicado:

Abra no navegador:
```
http://localhost:3000/api/admin/startup-fix
```

Deve retornar:
```json
{
  "success": true,
  "fixes": [
    "✅ Trigger V2 de leads aplicado (novo do zero)"
  ]
}
```

### Se ainda não funcionar:

1. **Verifique os logs do terminal do Next.js** - procure por erros
2. **Verifique o console do navegador (F12)** - veja se há erros
3. **Reinicie o servidor Next.js** - para garantir que o startup-fix rode

## 📝 Checklist Rápido

- [ ] Servidor Next.js está rodando
- [ ] WS-Bot está rodando na porta 8080
- [ ] WhatsApp está conectado
- [ ] Trigger V2 foi aplicado (via startup-fix)
- [ ] Mensagem foi enviada no WhatsApp
- [ ] Lead aparece no CRM

---

**Última atualização:** 2025-11-05
**Status:** ✅ Trigger V2 integrado no startup automático




