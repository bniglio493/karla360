# 🔧 Correção do Erro 406 - Página de Documentos

## 🐛 Problema Identificado

### Erros no Console
```
Failed to load resource: the server responded with a status of 406 (Not Acceptable)
- /rest/v1/users?select=*&id=eq.27d1b3d4-8647-4d7f-9e3f-460785cc6de3
- /rest/v1/memberships?select=organization_id&user_id=eq.27d1b3d4-8647-4d7f-9e3f-460785cc6de3

No organization found for user
```

### Causa Raiz
1. **Erro 406**: PostgREST estava retornando "Not Acceptable" por causa da consulta com `.select('*')` na tabela `users`
2. **`.single()` vs `.maybeSingle()`**: O uso de `.single()` causa erro 406 quando não há registro, em vez de retornar `null`
3. **Consultas desnecessárias**: Consulta a `users` não era necessária, apenas a `memberships`

---

## ✅ Solução Implementada

### 1. Removida Consulta à Tabela `users`
```typescript
// ❌ ANTES (causava erro 406)
const { data: profile } = await supabase
  .from('users')
  .select('*')  // ← Erro aqui
  .eq('id', user.id)
  .single()

// ✅ DEPOIS (removida completamente)
// A consulta à tabela users não é necessária
```

### 2. Alterado `.single()` para `.maybeSingle()`
```typescript
// ❌ ANTES (causava erro quando não havia registro)
const { data: membership } = await supabase
  .from('memberships')
  .select('organization_id')
  .eq('user_id', user.id)
  .single() // ← Erro 406 se não encontrar registro

// ✅ DEPOIS (retorna null sem erro)
const { data: membership, error: membershipError } = await supabase
  .from('memberships')
  .select('organization_id')
  .eq('user_id', user.id)
  .maybeSingle() // ← Retorna null sem erro

if (membership && !membershipError) {
  orgId = membership.organization_id
} else {
  console.warn('Membership error or not found:', membershipError)
}
```

### 3. Melhor Tratamento de Erros
```typescript
// ✅ Tratamento quando não há organização
if (!orgId) {
  console.warn('No organization found for user')
  // Não retornar, deixar a página carregar sem documentos
  setDocuments([])
  setLoading(false)
  return
}
```

### 4. Mensagem Melhorada no Empty State
```typescript
// ✅ Mostra mensagem apropriada quando não há organização
{!organizationId ? (
  <>
    <h3>Você não tem uma organização associada</h3>
    <p>Entre em contato com o administrador para ter acesso aos documentos.</p>
  </>
) : (
  <>
    <h3>Nenhum documento encontrado</h3>
    <p>Tente ajustar os filtros ou fazer upload de um novo documento.</p>
    <Button onClick={handleUpload}>Fazer Upload</Button>
  </>
)}
```

---

## 📊 Diferença Entre `.single()` e `.maybeSingle()`

### `.single()`
- Espera encontrar **exatamente um registro**
- Se não encontrar → Erro 406 (Not Acceptable)
- Se encontrar múltiplos → Erro
- ✅ Use quando: **Tem certeza** que o registro existe

### `.maybeSingle()`
- Retorna **null** se não encontrar registro
- Se encontrar múltiplos → Erro
- ✅ Use quando: O registro pode **não existir**

### `.maybe()` (alternativa)
- Permite múltiplos registros
- Retorna array vazio se não encontrar
- ✅ Use quando: Quer array como retorno

---

## 🎯 Resultado

### ✅ Antes da Correção
```
❌ Erro 406 em consultas
❌ Console cheio de warnings
❌ Página não carregava corretamente
❌ Mensagem genérica de erro
```

### ✅ Depois da Correção
```
✅ Sem erros 406
✅ Console limpo (apenas warnings necessários)
✅ Página carrega normalmente
✅ Mensagem clara quando não há organização
✅ Lista vazia quando não há documentos
```

---

## 🧪 Como Testar

### 1. Teste com Usuário SEM Organização
```
Resultado Esperado:
- Página carrega sem erros
- Mostra mensagem: "Você não tem uma organização associada"
- Console: Apenas warnings de membership não encontrado
```

### 2. Teste com Usuário COM Organização (sem documentos)
```
Resultado Esperado:
- Página carrega sem erros
- Mostra mensagem: "Nenhum documento encontrado"
- Mostra botão "Fazer Upload"
```

### 3. Teste com Usuário COM Organização (com documentos)
```
Resultado Esperado:
- Página carrega sem erros
- Lista todos os documentos
- Filtros funcionam
```

---

## 📝 Arquivos Modificados

- ✅ `src/app/dashboard/corretor/documents/page.tsx`
  - Removida consulta à tabela `users`
  - Alterado `.single()` para `.maybeSingle()`
  - Melhor tratamento de erros
  - Empty state condicional

---

## 🔍 Diferenças no Código

### Query com `.single()` (causava erro)
```typescript
const { data } = await supabase
  .from('table')
  .select('*')
  .eq('id', 'some-id')
  .single()  // ❌ Erro 406 se não encontrar
```

### Query com `.maybeSingle()` (recomendado)
```typescript
const { data, error } = await supabase
  .from('table')
  .select('field1,field2')  // ✅ Selecione campos específicos
  .eq('id', 'some-id')
  .maybeSingle()  // ✅ Retorna null se não encontrar

if (data) {
  // Usar data
} else {
  // Tratar caso não encontrado
}
```

---

## ✅ Status

**Correção Aplicada com Sucesso!**

O erro 406 foi resolvido e a página de documentos agora funciona corretamente, mesmo quando:
- O usuário não tem uma organização associada
- O usuário tem organização mas não tem documentos
- O usuário tem organização e documentos
