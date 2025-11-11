# 🧪 TESTE COMPLETO - UPLOAD DE IMAGENS

## ✅ PRÉ-REQUISITOS CONFIRMADOS
- [x] Bucket `property-images` criado
- [x] 4 policies RLS configuradas
- [x] APIs de upload implementadas
- [x] Componentes React criados

---

## 🚀 TESTE PASSO A PASSO

### **1. INICIAR O SISTEMA**
```bash
# Terminal 1 - Next.js
cd /Users/brunoniglio/fokus360
npm run dev

# Terminal 2 - ws-bot (se necessário)
cd /Users/brunoniglio/fokus360
npm run ws-bot
```

### **2. ACESSAR A PÁGINA DE PROPRIEDADES**
```
http://localhost:3000/dashboard/corretor/properties
```

### **3. CRIAR UMA PROPRIEDADE DE TESTE**
1. Clique em **"+ Nova Propriedade"**
2. Preencha os campos básicos:
   - **Título:** "Casa Teste Upload"
   - **Tipo:** Casa
   - **Preço:** 250000
   - **Área:** 120
   - **Quartos:** 3
   - **Banheiros:** 2
3. Clique em **"Salvar"**

### **4. TESTAR UPLOAD DE IMAGENS**
1. Na propriedade criada, clique em **"Gerenciar Imagens"**
2. Na aba **"Upload"**:
   - Arraste algumas imagens (JPG, PNG)
   - Ou clique em "Selecionar Arquivos"
   - **Limite:** Máximo 5MB por imagem
   - **Formatos:** JPG, PNG, WebP

### **5. VERIFICAR UPLOAD**
- ✅ **Progress bar** deve aparecer
- ✅ **Imagens** devem aparecer na galeria
- ✅ **Sem erros** no console do navegador

### **6. TESTAR FUNCIONALIDADES DA GALERIA**
1. **Definir capa:** Clique em "Definir como Capa"
2. **Deletar imagem:** Clique no "X" vermelho
3. **Reordenar:** Arraste as imagens

---

## 🔍 VERIFICAÇÕES TÉCNICAS

### **Console do Navegador (F12)**
- ❌ **Sem erros 401/403**
- ❌ **Sem erros de CORS**
- ✅ **Logs de upload progress**

### **Supabase Storage**
1. Acesse **Storage** no Supabase Studio
2. Verifique se as imagens aparecem em:
   ```
   property-images/
   ├── [organization_id]/
   │   └── [property_id]/
   │       ├── image1.jpg
   │       ├── image2.png
   │       └── ...
   ```

### **Banco de Dados**
Execute este SQL para verificar:
```sql
SELECT 
  p.title,
  pi.filename,
  pi.file_size,
  pi.is_cover,
  pi.created_at
FROM properties p
JOIN property_images pi ON p.id = pi.property_id
WHERE p.title = 'Casa Teste Upload'
ORDER BY pi.order_index;
```

---

## 🚨 POSSÍVEIS PROBLEMAS

### **❌ Erro 401 - Não autenticado**
- **Causa:** Problema de autenticação conhecido
- **Solução:** Continuar com outras funcionalidades

### **❌ Erro 403 - Acesso negado**
- **Causa:** Policies RLS incorretas
- **Solução:** Verificar `corrigir-bucket-id.sql`

### **❌ Erro 413 - Arquivo muito grande**
- **Causa:** Imagem > 5MB
- **Solução:** Reduzir tamanho da imagem

### **❌ Erro de CORS**
- **Causa:** Configuração do Supabase
- **Solução:** Verificar URL do Supabase

---

## ✅ CRITÉRIOS DE SUCESSO

- [ ] **Upload funciona** sem erros
- [ ] **Imagens aparecem** na galeria
- [ ] **Definir capa** funciona
- [ ] **Deletar imagem** funciona
- [ ] **Arquivos salvos** no Supabase Storage
- [ ] **Metadados salvos** no banco de dados

---

## 📝 RELATÓRIO DE TESTE

**Data:** ___________
**Status:** [ ] ✅ SUCESSO | [ ] ❌ FALHOU
**Problemas encontrados:**
- _________________________________
- _________________________________

**Próximos passos:**
- [ ] Continuar Sprint 3
- [ ] Corrigir problemas
- [ ] Testar outras funcionalidades
