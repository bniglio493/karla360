# ⚠️ ATENÇÃO: Criar Bucket "documents"

## 🎯 O QUE FAZER AGORA

**Você precisa criar o bucket "documents" no Supabase Storage.**

Este bucket será usado por:
- ✅ Página de Documentos: `/dashboard/corretor/documents`
- ✅ Página de Propriedades: Documentos vinculados às propriedades

**É o MESMO bucket para ambos!**

---

## 🚀 SOLUÇÃO RÁPIDA (2 minutos)

### Opção 1: Via Dashboard (Mais Fácil) ⭐

1. **Acesse:** https://supabase.com/dashboard (ou http://localhost:54323 se local)
2. **Clique em:** Storage (menu lateral)
3. **Clique em:** "New bucket"
4. **Preencha:**
   - Name: `documents`
   - ☑ Public bucket (MARQUE ESTA OPÇÃO!)
   - File size limit: `52428800` (50 MB) - opcional
5. **Clique em:** "Create bucket"
6. **Pronto!** ✅

### Opção 2: Via Script (Automático) 🛠️

Se estiver usando Supabase LOCAL:

```bash
./setup-documents-storage.sh
```

**Nota:** O script só funciona para Supabase local. Para produção, use a Opção 1.

---

## ✅ VERIFICAÇÃO

Após criar o bucket:

1. ✅ Vá em Storage > você deve ver o bucket `documents`
2. ✅ Teste na página de Documentos
3. ✅ Teste na página de Propriedades

---

## 📚 DOCUMENTAÇÃO COMPLETA

Para instruções detalhadas, veja:
- `CRIAR_BUCKET_DOCUMENTS_RAPIDO.md` - Guia passo a passo completo

---

## 🆘 PROBLEMA?

Se ainda não funcionar:
1. Verifique se o bucket está marcado como "Public bucket"
2. Verifique se o nome está exatamente `documents` (minúsculas)
3. Verifique os logs no console do navegador
4. Verifique os logs no servidor

---

**Tempo estimado: 2 minutos** ⏱️




