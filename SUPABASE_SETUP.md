# 🗄️ Configuração do Supabase - Karla360

## 📋 Passo a Passo Completo

### 1. Criar Projeto no Supabase
1. Acesse [supabase.com](https://supabase.com)
2. Clique em "Start your project"
3. Faça login com GitHub, Google ou email
4. Clique em "New Project"
5. Preencha:
   - **Name**: `fokus360`
   - **Database Password**: `sua_senha_super_segura`
   - **Region**: `South America (São Paulo)` (recomendado para Brasil)
6. Clique em "Create new project"

### 2. Obter Credenciais
Após criar o projeto, vá para **Settings > API**:

```bash
# Copie estes valores para o arquivo .env.local
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. Executar Migrações
Execute os comandos SQL no Supabase SQL Editor:

```sql
-- 1. Primeiro, execute o arquivo: supabase/migrations/001_initial_schema.sql
-- 2. Depois, execute o arquivo: supabase/migrations/002_rls_policies.sql
-- 3. Por fim, execute o arquivo: supabase/seed.sql
```

### 4. Configurar RLS (Row Level Security)
- Vá para **Authentication > Policies**
- Verifique se as políticas foram criadas corretamente
- Teste com diferentes usuários

### 5. Configurar Storage (Opcional)
- Vá para **Storage**
- Crie buckets para:
  - `property-images` (imagens de propriedades)
  - `documents` (documentos dos leads)
  - `avatars` (fotos de perfil)

### 6. Configurar Auth Providers
- Vá para **Authentication > Providers**
- Configure:
  - **Email**: Ativar
  - **Google**: Adicionar OAuth credentials
  - **GitHub**: Adicionar OAuth credentials

## 🔧 Comandos Úteis

```bash
# Instalar Supabase CLI
npm install -g supabase

# Login no Supabase
supabase login

# Inicializar projeto
supabase init

# Conectar ao projeto
supabase link --project-ref seu-projeto-id

# Aplicar migrações
supabase db push

# Gerar tipos TypeScript
supabase gen types typescript --project-id seu-projeto-id > src/lib/database.types.ts
```

## 🧪 Testando a Configuração

1. Acesse `http://localhost:3001/auth/signup`
2. Crie uma conta de teste
3. Verifique se o usuário aparece no Supabase Dashboard
4. Teste o login em `http://localhost:3001/auth/signin`

## 🚨 Troubleshooting

### Erro: "Invalid API key"
- Verifique se as chaves estão corretas no `.env.local`
- Certifique-se de que não há espaços extras

### Erro: "RLS policy violation"
- Verifique se as políticas RLS estão ativas
- Teste com diferentes usuários

### Erro: "Database connection failed"
- Verifique se o projeto está ativo no Supabase
- Confirme a região selecionada
