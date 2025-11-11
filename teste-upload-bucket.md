# 🧪 TESTE DE UPLOAD - Bucket Supabase

## 📌 CHECKLIST DE CONFIGURAÇÃO

Antes de testar o código, verifique:

- [ ] Bucket `property-images` criado
- [ ] Bucket marcado como **Public**
- [ ] Policy SELECT criada (public read)
- [ ] Policy INSERT criada (authenticated users)
- [ ] Policy UPDATE criada (property owners)
- [ ] Policy DELETE criada (property owners)

---

## 🧪 TESTE 1: Upload Manual (Supabase Studio)

**Objetivo:** Testar se o bucket foi criado corretamente

**Passos:**
1. No Supabase Studio → Storage
2. Clicar no bucket `property-images`
3. Clicar "Upload file"
4. Selecionar qualquer imagem do seu computador
5. Se upload funcionar → ✅ Bucket configurado!

---

## 🧪 TESTE 2: Upload via Interface (Depois de configurar)

**Pré-requisitos:**
- Ter uma propriedade criada no banco
- Ter o ID dessa propriedade

**Como testar:**

### **Opção A: Via Componente (RECOMENDADO)**

1. Criar uma página de teste temporária:

```tsx
// src/app/test-upload/page.tsx
'use client'

import { PropertyImagesManager } from '@/components/properties/property-images-manager'

export default function TestUploadPage() {
  // SUBSTITUA pelo ID de uma propriedade real do seu banco
  const propertyId = "SEU_PROPERTY_ID_AQUI"
  
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">
        Teste de Upload de Fotos
      </h1>
      
      <PropertyImagesManager propertyId={propertyId} />
    </div>
  )
}
```

2. Acessar: `http://localhost:3000/test-upload`

3. Testar:
   - Upload de 1 foto
   - Upload múltiplo (3-5 fotos)
   - Definir capa
   - Deletar foto

---

### **Opção B: Via API Direta (cURL)**

**1. Preparar arquivo de teste:**
```bash
# Criar uma imagem de teste (ou usar qualquer foto)
curl https://picsum.photos/800/600 > test-image.jpg
```

**2. Upload via API:**
```bash
# SUBSTITUA:
# - SEU_PROPERTY_ID pelo ID real
# - ./test-image.jpg pelo caminho da sua foto

curl -X POST http://localhost:3000/api/properties/SEU_PROPERTY_ID/images \
  -F "images=@./test-image.jpg"
```

**3. Verificar resposta:**
```json
{
  "images": [
    {
      "id": "...",
      "url": "...",
      "filename": "test-image.jpg",
      "is_cover": true,
      ...
    }
  ],
  "uploaded": 1,
  "failed": 0
}
```

✅ Se ver isso, funcionou!

---

## 🐛 TROUBLESHOOTING

### **Erro: "Bucket not found"**
❌ Bucket não foi criado ou nome está errado
✅ Verificar: Nome deve ser exatamente `property-images`

### **Erro: "Row Level Security policy violation"**
❌ Policies não foram criadas corretamente
✅ Verificar: 4 policies (SELECT, INSERT, UPDATE, DELETE)

### **Erro: "File too large"**
❌ Arquivo maior que 10MB
✅ Solução: Usar arquivo menor ou aumentar limite

### **Erro: "Invalid file type"**
❌ Tipo de arquivo não suportado
✅ Solução: Usar JPG, PNG, WEBP ou HEIC

### **Erro: 401 Unauthorized**
❌ Problema de autenticação (erro conhecido)
✅ Solução: Será resolvido depois (não impede teste do bucket)

---

## ✅ SUCESSO - CHECKLIST FINAL

Após testar tudo, você deve ter:

- [x] Bucket criado e visível no Supabase Studio
- [x] Upload manual funcionou (via Studio)
- [ ] Upload via código funcionou (1 foto)
- [ ] Upload múltiplo funcionou (3-5 fotos)
- [ ] Definir capa funcionou
- [ ] Deletar foto funcionou
- [ ] Fotos aparecem na galeria
- [ ] Limite de 20 fotos está funcionando

---

## 📞 PRÓXIMOS PASSOS

Se tudo funcionou:
- ✅ DIA 5-6 está 100% completo!
- ✅ Sistema de fotos validado
- 🚀 Pronto para DIA 7-8 (Vinculação Leads)

Se algo não funcionou:
- 🐛 Me envie o erro exato
- 🔧 Eu corrijo rapidamente
- ✅ Testamos novamente

---

**Boa sorte! 🍀**

