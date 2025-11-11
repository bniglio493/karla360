# 🤖 Configuração MCP OpenAI - Karla360

## ✅ **O que foi instalado:**
- ✅ Pacote `@openai/agents` instalado localmente
- ✅ Pacote `@openai/agents-core` instalado localmente
- ✅ Pacote `@browsermcp/mcp` instalado localmente
- ✅ Configuração MCP atualizada no `.cursor/mcp.json`

## 🔧 **Configuração Necessária**

### 1. **Obter Chave da OpenAI**

**Para Desenvolvimento:**
1. Acesse [OpenAI Platform](https://platform.openai.com/api-keys)
2. Clique em **"Create new secret key"**
3. Nome: `fokus360-development`
4. Copie a chave: `sk-...`
5. Adicione ao seu `.env.local`:

```bash
OPENAI_API_KEY=sk-...
```

**Para Produção:**
1. Use uma chave de produção da OpenAI
2. Configure limites de uso apropriados
3. Monitore o uso e custos

### 2. **Configurar no Cursor**

**Opção A: Via Interface do Cursor (Recomendado)**
1. Abra **Settings** (Cmd + ,)
2. Vá em **Features** → **MCP**
3. Clique em **"Add MCP Server"**
4. Preencha:
   - **Name**: `openai-agents`
   - **Command**: `npx`
   - **Args**: `-y @openai/agents`
   - **Environment Variables**: `OPENAI_API_KEY` = `sua_chave_aqui`

**Opção B: Via Arquivo de Configuração**
- O arquivo `.cursor/mcp.json` já está configurado
- Apenas adicione sua chave OpenAI no `.env.local`

### 3. **Reiniciar o Cursor**
1. Feche completamente o Cursor
2. Abra novamente
3. Aguarde alguns segundos para os MCPs carregarem

## 🛠️ **Ferramentas Disponíveis**

Com o MCP OpenAI configurado, você terá acesso a:

### **Agentes OpenAI**
- **Multi-agent workflows** - Fluxos de trabalho com múltiplos agentes
- **Tool calling** - Chamada de ferramentas
- **Function calling** - Chamada de funções
- **Streaming responses** - Respostas em tempo real

### **Browser Automation** (via @browsermcp/mcp)
- **Web scraping** - Extração de dados da web
- **Browser testing** - Testes automatizados
- **Screenshot capture** - Captura de telas
- **Page interaction** - Interação com páginas web

### **Memory & Thinking** (via MCPs já instalados)
- **Sequential thinking** - Pensamento sequencial
- **Memory management** - Gerenciamento de memória
- **File system access** - Acesso ao sistema de arquivos

## 🧪 **Testando o MCP OpenAI**

### **1. Verificar Conexão**
No chat do Cursor, teste:
```
"Teste a conexão com a OpenAI"
```

### **2. Criar um Agente**
```
"Crie um agente OpenAI para análise de leads imobiliários"
```

### **3. Usar Browser Automation**
```
"Capture uma screenshot da página principal do site"
```

### **4. Usar Memory**
```
"Salve na memória que estamos trabalhando no projeto Karla360"
```

## 🚨 **Troubleshooting**

### **Erro: "Invalid API key"**
- Verifique se a chave OpenAI está correta
- Confirme se a chave tem as permissões necessárias

### **Erro: "MCP server not found"**
- Verifique se os pacotes estão instalados
- Reinicie o Cursor completamente

### **Erro: "Rate limit exceeded"**
- Verifique os limites de uso da sua conta OpenAI
- Configure limites apropriados no dashboard

## 🔐 **Segurança**

### **Chaves de API**
- **Nunca** commite chaves em repositórios públicos
- Use variáveis de ambiente para armazenar chaves
- Configure limites de uso apropriados

### **Monitoramento**
- Monitore o uso da API no [OpenAI Dashboard](https://platform.openai.com/usage)
- Configure alertas de uso
- Revise logs regularmente

## 📊 **Monitoramento**

### **Métricas Importantes**
- **Tokens utilizados** por requisição
- **Custo mensal** da API
- **Taxa de sucesso** das requisições
- **Tempo de resposta** médio

### **Alertas Configurados**
- Uso > 80% do limite mensal
- Custo > $100/mês
- Taxa de erro > 5%
- Tempo de resposta > 10s

## 🎯 **Casos de Uso no Karla360**

### **1. Análise de Leads**
- Qualificação automática de leads
- Análise de sentimento das mensagens
- Scoring de leads com IA

### **2. Automação de Respostas**
- Respostas automáticas personalizadas
- Sugestões de follow-up
- Geração de conteúdo

### **3. Análise de Dados**
- Insights sobre performance
- Relatórios automatizados
- Previsões de vendas

### **4. Integração com Browser**
- Coleta de dados de imóveis
- Testes automatizados
- Monitoramento de concorrentes

## 🚀 **Próximos Passos**

1. **Configure sua chave OpenAI** no `.env.local`
2. **Reinicie o Cursor**
3. **Teste as ferramentas** no chat
4. **Integre com seu código** usando os agentes

---

**💡 Dica**: Use o MCP OpenAI para automatizar tarefas complexas como análise de leads, geração de conteúdo e automação de processos!

**🔗 Documentação**: [OpenAI MCP Official Docs](https://platform.openai.com/docs/mcp)



