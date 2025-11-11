# 🚀 Guia Completo: Configurar MCP Supabase no Cursor

## ✅ O que já foi feito:
- ✅ Instalado `@supabase/mcp-server-supabase` no projeto
- ✅ Criado arquivo `mcp.json` com configuração
- ✅ Atualizado `env.example` com variáveis necessárias

## 🔧 Passo a Passo para Configurar no Cursor:

### 1. Obter Credenciais do Supabase

**Project Reference ID:**
1. Acesse [Supabase Dashboard](https://supabase.com/dashboard)
2. Selecione seu projeto
3. Vá em **Settings** → **General**
4. Copie o **Project Reference ID** (ex: `abcdefghijklmnop`)

**Personal Access Token:**
1. No Supabase Dashboard, vá em **Settings** → **Access Tokens**
2. Clique em **Generate new token**
3. Dê um nome: "Cursor MCP"
4. Copie o token gerado

### 2. Configurar Variáveis de Ambiente

Crie/edite o arquivo `.env.local`:

```bash
# Suas variáveis existentes
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Novas variáveis para MCP
SUPABASE_PROJECT_REF=seu_project_ref_aqui
SUPABASE_ACCESS_TOKEN=seu_personal_access_token_aqui
```

### 3. Configurar MCP no Cursor

**Opção A: Via Interface do Cursor (Recomendado)**

1. **Abrir Cursor**
2. **Ir para Settings** (Cmd + , no Mac ou Ctrl + , no Windows/Linux)
3. **Navegar para Features** → **MCP**
4. **Clicar em "Add MCP Server"**
5. **Preencher os campos:**
   - **Name**: `supabase`
   - **Command**: `npx`
   - **Args**: `@supabase/mcp-server-supabase@latest --read-only --project-ref=SEU_PROJECT_REF_AQUI`
   - **Working Directory**: `/Users/brunoniglio/fokus360`
   - **Environment Variables**:
     - `SUPABASE_ACCESS_TOKEN`: `seu_token_aqui`
6. **Clicar em "Save"**

**Opção B: Via Arquivo de Configuração**

1. **Criar pasta `.cursor`** na raiz do projeto:
   ```bash
   mkdir .cursor
   ```

2. **Mover arquivo de configuração:**
   ```bash
   mv mcp.json .cursor/mcp.json
   ```

3. **Editar o arquivo** `.cursor/mcp.json` e substituir as variáveis:
   ```json
   {
     "mcpServers": {
       "supabase": {
         "command": "npx",
         "args": [
           "-y",
           "@supabase/mcp-server-supabase@latest",
           "--read-only",
           "--project-ref=SEU_PROJECT_REF_REAL"
         ],
         "env": {
           "SUPABASE_ACCESS_TOKEN": "SEU_TOKEN_REAL"
         }
       }
     }
   }
   ```

### 4. Reiniciar o Cursor

1. **Fechar completamente o Cursor**
2. **Abrir novamente**
3. **Aguardar alguns segundos** para o MCP carregar

### 5. Verificar se Funcionou

1. **Abrir o chat do Cursor** (Cmd + L)
2. **Procurar por "Tools"** na interface do chat
3. **Testar com comandos como:**
   - "Liste as tabelas do meu banco Supabase"
   - "Mostre a estrutura da tabela contacts"
   - "Quantos leads temos no banco?"

## 🔍 Como Saber se Está Funcionando:

### ✅ Sinais de Sucesso:
- Aparece "Tools" no chat do Cursor
- Você pode ver ferramentas MCP disponíveis
- Comandos sobre banco de dados funcionam
- Status do MCP aparece como "Connected" nas configurações

### ❌ Sinais de Problema:
- Não aparece "Tools" no chat
- Erro de conexão nas configurações
- Comandos sobre banco não funcionam

## 🚨 Troubleshooting:

### Erro: "Server not found"
- Verifique se o `SUPABASE_PROJECT_REF` está correto
- Confirme se o token tem as permissões necessárias

### Erro: "Authentication failed"
- Verifique se o `SUPABASE_ACCESS_TOKEN` está correto
- Gere um novo token se necessário

### Erro: "Command not found"
- O pacote já está instalado localmente, então deve funcionar com `npx`

### MCP não aparece no chat:
- Reinicie o Cursor completamente
- Verifique se o servidor está "Connected" nas configurações
- Aguarde alguns segundos após reiniciar

## 🎯 Próximos Passos:

1. **Configure as credenciais** seguindo os passos acima
2. **Reinicie o Cursor**
3. **Teste no chat** com comandos sobre seu banco
4. **Me avise** se funcionou ou se precisa de ajuda!

---

**💡 Dica**: Se ainda não funcionar, me envie uma captura de tela das configurações MCP no Cursor para eu te ajudar melhor!



