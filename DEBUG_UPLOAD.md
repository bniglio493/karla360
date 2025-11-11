# 🐛 Debug - Upload de Documentos

## Problema Reportado
"Quando clico em enviar documentos mesmo já anexado um documento ele diz que tenho que selecionar um documento"

## Correções Aplicadas

### 1. ✅ Logs de Debug Adicionados
```typescript
// Ao selecionar arquivo
console.log('✅ Arquivo selecionado:', file.name, 'Tamanho:', file.size)

// Ao tentar enviar
console.log('📤 Tentando enviar:', { selectedFile, organizationId })
```

### 2. ✅ Indicadores Visuais Melhorados
- **Arquivo selecionado**: Mostra em verde "✅ Arquivo selecionado"
- **Sem arquivo**: Mostra em amarelo "⚠️ Nenhum arquivo selecionado"

### 3. ✅ Validações Separadas
```typescript
// Valida arquivo e organização separadamente
if (!selectedFile) {
  alert('Por favor, selecione um arquivo')
  return
}

if (!organizationId) {
  alert('Erro: Você não tem uma organização associada')
  return
}
```

---

## 🧪 Como Testar Agora

### 1. Abra o Console do Navegador
```
F12 → Console
```

### 2. Teste o Upload
1. Clique em "Upload"
2. Selecione um arquivo
3. **Verifique no console**: Deve aparecer "✅ Arquivo selecionado"
4. Clique em "Enviar Documento"
5. **Verifique no console**: Deve aparecer "📤 Tentando enviar"

### 3. Possíveis Mensagens

#### ✅ Arquivo Selecionado Corretamente
```
✅ Arquivo selecionado: documento.pdf Tamanho: 1024000
📤 Tentando enviar: { selectedFile: File, organizationId: "..." }
```

#### ❌ Problema: Estado Não Atualiza
```
❌ Nenhum arquivo selecionado
📤 Tentando enviar: { selectedFile: null, organizationId: "..." }
```

#### ❌ Problema: Sem Organização
```
✅ Arquivo selecionado: documento.pdf Tamanho: 1024000
📤 Tentando enviar: { selectedFile: File, organizationId: null }
❌ Sem organização
```

---

## 🔍 Diagnóstico

### Se o console mostra "❌ Nenhum arquivo selecionado"
**Problema**: O estado `selectedFile` não está sendo atualizado

**Solução**: Verificar se o handler `handleFileSelect` está sendo chamado

### Se o console mostra "selectedFile: File" mas ainda dá erro
**Problema**: O arquivo pode não estar sendo enviado corretamente no FormData

**Solução**: Verificar se `formData.append('file', selectedFile)` está correto

### Se aparece "selectedFile: null"
**Problema**: O input file não está disparando o onChange

**Possíveis causas**:
1. Input está sendo resetado antes do onChange
2. React não está detectando a mudança
3. O modal está fechando e abrindo rapidamente

---

## 🛠️ Soluções Implementadas

### 1. Key no Input
```typescript
<input
  key={showUploadModal.toString()}  // Reseta o input quando modal abre
  type="file"
  onChange={handleFileSelect}
/>
```

### 2. ID no Input
```typescript
<input
  id="file-input"  // Para referência direta se necessário
  ...
/>
```

### 3. Feedback Visual
```typescript
{selectedFile && (
  <p className="text-green-600">✅ Arquivo selecionado: {selectedFile.name}</p>
)}

{!selectedFile && (
  <p className="text-amber-600">⚠️ Nenhum arquivo selecionado</p>
)}
```

---

## 🎯 Próximos Passos

1. **Teste o upload** com o console aberto
2. **Copie as mensagens** que aparecerem no console
3. **Envie as mensagens** para diagnóstico

Se o problema persistir, possíveis soluções adicionais:
- Usar ref em vez de state para o input file
- Adicionar debounce no handler
- Verificar se há algum componente pai resetando o estado

---

## 📋 Checklist de Debug

- [ ] Console está aberto (F12)
- [ ] Arquivo foi selecionado no input
- [ ] Mensagem "✅ Arquivo selecionado" aparece no console
- [ ] Mensagem "✅ Arquivo selecionado" aparece na UI
- [ ] Clicou em "Enviar Documento"
- [ ] Mensagem "📤 Tentando enviar" aparece no console
- [ ] Verificou o que aparece no objeto: `{ selectedFile, organizationId }`

---

## 🔗 Arquivos Modificados

- `src/app/dashboard/corretor/documents/page.tsx`
  - Adicionados console.logs
  - Melhorado feedback visual
  - Validações separadas
