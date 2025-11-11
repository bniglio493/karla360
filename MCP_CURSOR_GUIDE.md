# 🎯 Guia Completo MCP no Cursor - Karla360

## 📚 **Baseado na Documentação Oficial**

### **✅ O que é MCP no Cursor:**
- **Cursor é um cliente MCP** - Conecta-se a servidores MCP
- **Claude (Anthropic)** - LLM que usa as ferramentas MCP
- **Arquivo de configuração** - `mcp.json` define os servidores

## 🔧 **Métodos de Configuração**

### **1. Via Interface de Usuário (Recomendado)**
1. Abra **Cursor Settings** (Cmd + ,)
2. Vá em **Features** → **MCP**
3. Clique em **"Add new global MCP server"**
4. Preencha:
   - **Nome**: Nome amigável
   - **Tipo**: StreamableHttp (remoto) ou stdio (local)
   - **URL/Comando**: Endereço do servidor
   - **Token**: Autenticação (se necessário)

### **2. Via Arquivo JSON (Mais Flexível)**
- **Global**: `~/.cursor/mcp.json` (todos os projetos)
- **Local**: `.cursor/mcp.json` (projeto específico)

## 📋 **Nossa Configuração Atual**

### **✅ MCPs Configurados (stdio - locais):**
```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": ["-y", "@supabase/mcp-server-supabase@latest", "--read-only", "--project-ref=${SUPABASE_PROJECT_REF}"],
      "env": {
        "SUPABASE_ACCESS_TOKEN": "${SUPABASE_ACCESS_TOKEN}"
      }
    },
    "stripe": {
      "command": "npx",
      "args": ["-y", "@stripe/mcp", "--tools=all"],
      "env": {
        "STRIPE_SECRET_KEY": "${STRIPE_SECRET_KEY}"
      }
    },
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/Users/brunoniglio/fokus360"]
    },
    "memory": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"]
    },
    "sequential-thinking": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-sequential-thinking"]
    },
    "browser": {
      "command": "npx",
      "args": ["-y", "@browsermcp/mcp"]
    },
    "playwright": {
      "command": "npx",
      "args": ["-y", "@playwright/mcp"]
    }
  }
}
```

## 🧪 **Como Testar os MCPs**

### **1. Reiniciar o Cursor**
1. Feche completamente o Cursor
2. Abra novamente
3. Aguarde 15-20 segundos

### **2. Verificar no Chat**
```
"Liste as ferramentas MCP disponíveis"
```

### **3. Testar MCPs Específicos**

**MCP Supabase:**
```
"Liste as tabelas do banco Supabase"
```

**MCP Stripe:**
```
"Liste os clientes do Stripe"
```

**MCP Filesystem:**
```
"Liste os arquivos na pasta src/components"
```

**MCP Memory:**
```
"Salve na memória que estamos trabalhando no Karla360"
```

**MCP Browser:**
```
"Capture uma screenshot da página atual"
```

**MCP Playwright:**
```
"Execute um teste E2E na página principal"
```

## 🚨 **Troubleshooting**

### **Se os MCPs não aparecem:**

1. **Verificar arquivo de configuração:**
   - Localização: `.cursor/mcp.json`
   - Sintaxe JSON válida
   - Variáveis de ambiente configuradas

2. **Verificar variáveis de ambiente:**
   ```bash
   # No .env.local
   SUPABASE_PROJECT_REF=seu_project_ref
   SUPABASE_ACCESS_TOKEN=seu_token
   STRIPE_SECRET_KEY=sk_test_...
   ```

3. **Recarregar janela:**
   - Cmd+Shift+P → "Developer: Reload Window"

4. **Verificar logs:**
   - Developer Tools (Cmd+Option+I)
   - Console para erros MCP

## 🎯 **Próximos Passos**

### **1. Testar MCPs Atuais**
- Verificar se aparecem no chat
- Testar funcionalidades básicas
- Documentar problemas encontrados

### **2. Adicionar MCPs Remotos (Futuro)**
- Criar servidor MCP personalizado
- Configurar StreamableHttp
- Adicionar autenticação

### **3. Integrar com Karla360**
- Usar MCP Supabase para dados
- Usar MCP Stripe para pagamentos
- Automatizar tarefas com MCPs

## 📚 **Recursos Adicionais**

- **Documentação Cursor**: [docs.cursor.com](https://docs.cursor.com)
- **MCP Directory**: [cursor.directory/mcp](https://cursor.directory/mcp)
- **Anthropic MCP**: [github.com/modelcontextprotocol](https://github.com/modelcontextprotocol)

---

**💡 Dica**: Comece testando os MCPs que já temos configurados antes de adicionar novos!

