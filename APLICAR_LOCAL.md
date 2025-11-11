# 🚀 Aplicar Migração no Supabase Local

## Opção 1: Via Supabase Studio (RECOMENDADO - Mais Fácil)

### Passos:

1. **Acesse o Supabase Studio Local:**
   ```
   http://localhost:54323
   ```

2. **No menu lateral:**
   - Clique em **"SQL Editor"** (ou Database > SQL Editor)

3. **Cole o SQL:**
   - Abra o arquivo: `MIGRACAO_PROPRIEDADES.sql`
   - Copie TODO o conteúdo (Ctrl+A, Ctrl+C)
   - Cole no editor SQL

4. **Execute:**
   - Clique em **"Run"** ou pressione **Ctrl+Enter**

5. **Confirme:**
   - Deve aparecer: "Success. No rows returned"

---

## Opção 2: Via Terminal (Usando Supabase CLI)

### Se você estiver com o CLI configurado:

```bash
# Aplicar migração específica
npx supabase migration up --file 036_add_property_fields.sql

# OU aplicar todas as migrações pendentes
npx supabase db reset
```

---

## ⚡ Quick Start (Copie e Cole no Studio)

1. Acesse: **http://localhost:54323**
2. Clique em: **SQL Editor**
3. Abra o arquivo: **`MIGRACAO_PROPRIEDADES.sql`**
4. Copie TODO o conteúdo
5. Cole no SQL Editor
6. Clique em **Run**

---

## ✅ Como Verificar se Funcionou

Após aplicar a migração:

1. Vá em: **Table Editor** (Menu lateral)
2. Selecione a tabela: **`properties`**
3. Role até o final da tabela
4. Você deve ver os novos campos:
   - `videos`
   - `virtual_tour_url`
   - `neighborhood`
   - `zip_code`
   - `street`
   - `condominium_fee`
   - `iptu`
   - `suites`
   - `furnished`
   - `has_pool`
   - etc...

---

## 🎯 Após Aplicar

✅ Todos os 40+ novos campos estarão disponíveis
✅ O modal de propriedades funcionará completamente  
✅ Você poderá cadastrar propriedades com todos os detalhes
✅ Upload de imagens/vídeos funcionará

---

## 📞 Se Houver Erro

Copie a mensagem de erro e me envie!

