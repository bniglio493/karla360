# Configuração MCP Supabase no Cursor

Este guia te ajudará a configurar o MCP (Model Context Protocol) Supabase no Cursor para integração com seu projeto.

## ✅ Arquivos Criados

1. **`.cursorrules`** - Configurações do projeto para o Cursor
2. **`mcp.json`** - Configuração dos servidores MCP
3. **`env.example`** - Atualizado com variáveis MCP

## 🔧 Configuração Necessária

### 1. Obter Credenciais do Supabase

Você precisa de duas informações do seu projeto Supabase:

#### Project Reference ID
1. Acesse o [Supabase Dashboard](https://supabase.com/dashboard)
2. Selecione seu projeto
3. Vá em **Settings** > **General**
4. Copie o **Project Reference ID** (ex: `abcdefghijklmnop`)

#### Personal Access Token
1. No Supabase Dashboard, vá em **Settings** > **Access Tokens**
2. Clique em **Generate new token**
3. Dê um nome para o token (ex: "Cursor MCP")
4. Copie o token gerado

### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto com:

```bash
# Suas variáveis existentes do Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Novas variáveis para MCP
SUPABASE_PROJECT_REF=seu_project_ref_aqui
SUPABASE_ACCESS_TOKEN=seu_personal_access_token_aqui
```

### 3. Configurar Cursor

1. **Abrir Cursor**
2. **Ir para Settings** (Cmd/Ctrl + ,)
3. **Navegar para Features > MCP**
4. **Adicionar novo servidor MCP:**
   - **Name**: `supabase`
   - **Command**: `npx`
   - **Args**: `-y @supabase/mcp-server-supabase@latest --read-only --project-ref=SEU_PROJECT_REF`
   - **Environment Variables**:
     - `SUPABASE_ACCESS_TOKEN`: `seu_token_aqui`

### 4. Alternativa: Usar arquivo de configuração

Se preferir usar o arquivo `mcp.json` que criamos:

1. **Mover o arquivo** `mcp.json` para a pasta `.cursor/` na raiz do projeto
2. **Renomear** para `.cursor/mcp.json`
3. **Substituir** as variáveis `${SUPABASE_PROJECT_REF}` e `${SUPABASE_ACCESS_TOKEN}` pelos valores reais

## 🧪 Testando a Conexão

1. **Reiniciar o Cursor**
2. **Abrir o chat do Cursor**
3. **Testar com comandos como:**
   - "Liste as tabelas do meu banco Supabase"
   - "Mostre a estrutura da tabela contacts"
   - "Quantos leads temos no banco?"

## 🔍 Funcionalidades Disponíveis

Com o MCP Supabase configurado, você poderá:

- **Consultar esquemas** de banco de dados
- **Listar tabelas** e suas estruturas
- **Executar queries** (somente leitura)
- **Analisar dados** em tempo real
- **Gerar código** baseado na estrutura do banco
- **Fazer debugging** de queries SQL

## 🚨 Segurança

- O MCP está configurado em modo **read-only** por segurança
- Use apenas **Personal Access Tokens** com permissões mínimas necessárias
- **Nunca** commite tokens em repositórios públicos

## 🆘 Troubleshooting

### Erro: "Server not found"
- Verifique se o `SUPABASE_PROJECT_REF` está correto
- Confirme se o token tem as permissões necessárias

### Erro: "Authentication failed"
- Verifique se o `SUPABASE_ACCESS_TOKEN` está correto
- Gere um novo token se necessário

### Erro: "Command not found"
- Execute: `npm install -g @supabase/mcp-server-supabase`
- Ou use `npx` (que já está configurado)

## 📚 Recursos Adicionais

- [Documentação MCP Supabase](https://supabase.com/docs/guides/getting-started/mcp)
- [Supabase Dashboard](https://supabase.com/dashboard)
- [Cursor MCP Documentation](https://docs.cursor.com/features/mcp)

---

**Próximos passos**: Após configurar, teste fazendo perguntas sobre seu banco de dados no chat do Cursor!



