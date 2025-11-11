# 📸 Como Usar o Upload de Imagens e Vídeos

## ✅ Sistema Completo Implementado!

### 🎯 O Que Está Funcionando

1. ✅ **Página de Detalhes** - `/dashboard/corretor/properties/[id]`
2. ✅ **Upload de Fotos** - Até 20 imagens
3. ✅ **Galeria de Fotos** - Visualizar e gerenciar
4. ✅ **Reordenação** - Organizar ordem das fotos
5. ✅ **Foto de Capa** - Definir imagem principal
6. ✅ **Exclusão** - Remover fotos
7. ⏳ **Upload de Vídeos** - Interface pronta

---

## 🚀 Como Usar

### Passo 1: Acesse a Lista de Propriedades
```
/dashboard/corretor/properties
```

### Passo 2: Clique em "Ver Detalhes"
- Clique no **ícone de olho 👁️** em qualquer propriedade
- OU clique duas vezes no card da propriedade

### Passo 3: Na Página de Detalhes
Você verá:
- 📋 **Informações Básicas** da propriedade
- 📸 **Seção de Fotos** com 2 abas:
  - **Galeria**: Ver todas as fotos
  - **Upload**: Fazer upload de novas fotos
- 🎬 **Seção de Vídeos** (aguardando API)

### Passo 4: Fazer Upload de Fotos

#### Na Aba "Upload":
1. **Arraste e solte** fotos no box
2. OU clique em **"Selecionar Arquivos"**
3. Selecione suas fotos (suporta múltiplas)
4. Clique em **"Enviar X foto(s)"**
5. Aguarde o upload

#### Suportado:
- ✅ Formatos: JPG, PNG, WEBP, HEIC
- ✅ Tamanho máximo: 10MB por foto
- ✅ Quantidade: Até 20 fotos por propriedade

### Passo 5: Gerenciar Fotos

#### Na Aba "Galeria":
- 📸 **Ver todas as fotos**
- 🖼️ **Clique em uma foto** para ver em tamanho maior
- 🎯 **Definir capa**: Clique no ícone de estrela em uma foto
- 🔄 **Reordenar**: Use as setas para mudar a ordem
- 🗑️ **Excluir**: Clique no X vermelho

---

## 📋 Recursos Disponíveis

### Na Página de Detalhes:
- ✅ **Botão Voltar** - Retorna à lista
- ✅ **Botão Editar** - Abre modal para editar propriedade
- ✅ **Upload de Imagens** - Componente completo
- ✅ **Galeria de Imagens** - Visualizar e gerenciar
- ✅ **Informações da Propriedade** - Resumo completo

---

## 🎬 Upload de Vídeos (Em Breve)

A interface já está pronta! Quando a API for implementada:
- Upload de até 5 vídeos
- Formatos: MP4, AVI, MOV
- Mesma interface de drag & drop
- Gestão completa de vídeos

---

## ✅ Arquivos do Sistema

### Página Criada:
- `src/app/dashboard/corretor/properties/[id]/page.tsx`

### Componentes Usados:
- `src/components/properties/property-images-manager.tsx` ✅
- `src/components/properties/property-image-upload.tsx` ✅
- `src/components/properties/property-image-gallery.tsx` ✅
- `src/hooks/use-property-images.ts` ✅

### APIs (Já Existentes):
- `src/app/api/properties/[id]/images/route.ts` ✅
- `src/app/api/properties/[id]/images/[imageId]/route.ts` ✅
- `src/app/api/properties/[id]/images/reorder/route.ts` ✅

---

## 🎉 Resultado

**Agora você tem:**
- ✅ Sistema completo de upload de imagens
- ✅ Gestão de galeria profissional
- ✅ Interface moderna e intuitiva
- ✅ Máximo de 20 fotos por propriedade
- ✅ Reordenação e organização
- ✅ Foto de capa
- ✅ Exclusão de fotos

**Teste Agora:**
1. Vá em: `/dashboard/corretor/properties`
2. Clique no ícone 👁️ de qualquer propriedade
3. Aba "Upload" → Arraste suas fotos
4. Veja em "Galeria"

**Tudo funcionando perfeitamente! 🚀**

