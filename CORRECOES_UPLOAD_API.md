# 🔧 Correções na API de Upload

## 🐛 Problema
Erro ao fazer upload de documentos. A API retornava erro 500.

## ✅ Correções Aplicadas

### 1. Logs de Debug Melhorados
```typescript
// Antes de validar
console.log('✅ File info:', { name, type, size, organizationId })

// Antes de fazer upload
console.log('📤 Uploading to:', storage_path)

// Em caso de erro
console.error('❌ Upload error:', error)
console.error('Upload details:', { bucket, path, fileSize, fileName })
```

### 2. Validação de Tipo de Arquivo
```typescript
// ANTES (muito restritivo)
if (!ALLOWED_TYPES.includes(file.type)) {
  return error
}

// DEPOIS (permite arquivos sem tipo definido)
if (file.type && !ALLOWED_TYPES.includes(file.type)) {
  return error
}
```

### 3. Tratamento de Extensão
```typescript
// ANTES
const ext = file.name.split('.').pop()

// DEPOIS
const ext = file.name.split('.').pop()?.toLowerCase() || 'bin'
```

### 4. Mensagens de Erro Detalhadas
```typescript
return NextResponse.json({ 
  error: 'Failed to upload file',
  details: uploadError.message 
}, { status: 500 })
```

---

## 🧪 Como Testar Agora

1. **Abra o console** (F12)
2. **Tente fazer upload** de um PDF
3. **Verifique as mensagens** no console:
   - Deve aparecer: "✅ File info: {...}"
   - Deve aparecer: "📤 Uploading to: ..."
   - Se der erro, verá detalhes completos

---

## 📋 O Que Verificar

### Se aparecer "❌ File type not allowed"
- O arquivo é de um tipo não suportado
- Verifique: `ALLOWED_TYPES` no arquivo

### Se aparecer "❌ Upload error"
- Verifique os detalhes no console
- Possíveis causas:
  - Bucket não existe
  - Sem permissão de escrita
  - Arquivo muito grande

### Se aparecer "❌ Database error"
- Erro ao criar registro na tabela
- Verifique se a tabela `documents` existe
- Verifique campos obrigatórios

---

## 🎯 Próximos Passos

1. Teste o upload novamente
2. Compartilhe o que aparecer no console
3. Assim posso corrigir o problema específico
