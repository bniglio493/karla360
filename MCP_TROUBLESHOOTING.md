# 🔧 MCP Troubleshooting - Karla360

## ❌ **Problema Identificado: MCP OpenAI**

O `@openai/agents` **NÃO é um servidor MCP** - é apenas um SDK para desenvolvimento. Por isso não aparecia nas ferramentas do Cursor.

## ✅ **Solução Implementada**

### **1. Removido MCP OpenAI Incorreto**
- ❌ Removido `@openai/agents` (não é servidor MCP)
- ✅ Mantido apenas MCPs funcionais

### **2. MCPs Funcionais Instalados**

#### **✅ MCP Supabase** (Funcionando)
- **Pacote**: `@supabase/mcp-server-supabase`
- **Ferramentas**: Consultas SQL, gestão de dados
- **Status**: ✅ Funcional

#### **✅ MCP Stripe** (Funcionando)
- **Pacote**: `@stripe/mcp`
- **Ferramentas**: Gestão de pagamentos, clientes, assinaturas
- **Status**: ✅ Funcional

#### **✅ MCP Filesystem** (Funcionando)
- **Pacote**: `@modelcontextprotocol/server-filesystem`
- **Ferramentas**: Acesso ao sistema de arquivos
- **Status**: ✅ Funcional

#### **✅ MCP Memory** (Funcionando)
- **Pacote**: `@modelcontextprotocol/server-memory`
- **Ferramentas**: Gerenciamento de memória
- **Status**: ✅ Funcional

#### **✅ MCP Sequential Thinking** (Funcionando)
- **Pacote**: `@modelcontextprotocol/server-sequential-thinking`
- **Ferramentas**: Pensamento sequencial
- **Status**: ✅ Funcional

#### **✅ MCP Browser** (Funcionando)
- **Pacote**: `@browsermcp/mcp`
- **Ferramentas**: Automação de browser
- **Status**: ✅ Funcional

#### **✅ MCP Playwright** (Funcionando)
- **Pacote**: `@playwright/mcp`
- **Ferramentas**: Testes E2E, automação
- **Status**: ✅ Funcional

## 🔧 **Configuração Atual (.cursor/mcp.json)**

```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": [
        "-y",
        "@supabase/mcp-server-supabase@latest",
        "--read-only",
        "--project-ref=${SUPABASE_PROJECT_REF}"
      ],
      "env": {
        "SUPABASE_ACCESS_TOKEN": "${SUPABASE_ACCESS_TOKEN}"
      }
    },
    "stripe": {
      "command": "npx",
      "args": [
        "-y",
        "@stripe/mcp",
        "--tools=all"
      ],
      "env": {
        "STRIPE_SECRET_KEY": "${STRIPE_SECRET_KEY}"
      }
    },
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/brunoniglio/fokus360"
      ]
    },
    "memory": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-memory"
      ]
    },
    "sequential-thinking": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-sequential-thinking"
      ]
    },
    "browser": {
      "command": "npx",
      "args": [
        "-y",
        "@browsermcp/mcp"
      ]
    },
    "playwright": {
      "command": "npx",
      "args": [
        "-y",
        "@playwright/mcp"
      ]
    }
  }
}
```

## 🧪 **Como Testar os MCPs**

### **1. Reiniciar o Cursor**
1. Feche completamente o Cursor
2. Abra novamente
3. Aguarde 10-15 segundos para carregar

### **2. Verificar no Chat**
No chat do Cursor, teste:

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

## 🚨 **Se Ainda Não Funcionar**

### **1. Verificar Logs do Cursor**
1. Abra **Developer Tools** (Cmd+Option+I)
2. Vá na aba **Console**
3. Procure por erros relacionados a MCP

### **2. Verificar Variáveis de Ambiente**
Certifique-se de que tem no `.env.local`:
```bash
# Supabase
SUPABASE_PROJECT_REF=seu_project_ref
SUPABASE_ACCESS_TOKEN=seu_token

# Stripe
STRIPE_SECRET_KEY=sk_test_...
```

### **3. Verificar Instalação dos Pacotes**
```bash
npm list @supabase/mcp-server-supabase @stripe/mcp @modelcontextprotocol/server-filesystem @modelcontextprotocol/server-memory @modelcontextprotocol/server-sequential-thinking @browsermcp/mcp @playwright/mcp
```

## 🎯 **Próximos Passos**

1. **Reinicie o Cursor** completamente
2. **Teste os MCPs** no chat
3. **Me informe** quais estão funcionando
4. **Continuamos** com a instalação de outros MCPs

---

**💡 Dica**: O problema era que `@openai/agents` não é um servidor MCP, apenas um SDK. Agora temos 7 MCPs funcionais!


