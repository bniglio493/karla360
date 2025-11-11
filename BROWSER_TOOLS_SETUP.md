# Configuração do BrowserTools MCP no Cursor

## ✅ Passos Concluídos

1. **Configuração do MCP no Cursor** - ✅ Feito
   - Adicionado o servidor "browser-tools" ao arquivo `~/.cursor/mcp.json`
   - Configurado para usar `@agentdeskai/browser-tools-mcp@1.2.0`

2. **Script de Inicialização** - ✅ Criado
   - Criado o script `start-browser-tools.sh` para facilitar a execução

## 🔧 Próximos Passos

### 1. Instalar a Extensão do Chrome
- Acesse: https://browsertools.agentdesk.ai/
- Instale a extensão BrowserTools MCP no Google Chrome

### 2. Configurar a Extensão no Chrome
1. Abra o Chrome
2. Clique com o botão direito em qualquer página
3. Selecione "Inspecionar" para abrir o DevTools
4. No DevTools, procure pelo painel "BrowserToolsMCP"
5. Certifique-se de que o painel está ativo

### 3. Iniciar o Servidor
Execute um dos comandos abaixo:

**Opção A - Usando o script criado:**
```bash
cd /Users/brunoniglio/fokus360
./start-browser-tools.sh
```

**Opção B - Comando direto:**
```bash
npx @agentdeskai/browser-tools-server@1.2.0
```

### 4. Reiniciar o Cursor
- Feche completamente o Cursor
- Reabra o Cursor
- O BrowserTools MCP deve aparecer como disponível

## 🔍 Verificação

Para verificar se está funcionando:
1. No Cursor, abra o chat com IA
2. Digite algo como "tire uma screenshot da página atual"
3. Se o BrowserTools estiver funcionando, a IA conseguirá interagir com o navegador

## ⚠️ Troubleshooting

**Se não funcionar:**
1. Certifique-se de que apenas uma instância do DevTools está aberta
2. Reinicie o Chrome
3. Reinicie o servidor do BrowserTools
4. Reinicie o Cursor

**Verificar se o MCP está carregado:**
- No Cursor, vá em Settings > Features > Model Context Protocol
- Deve aparecer "browser-tools" na lista de servidores

## 📝 Notas Importantes

- O servidor do BrowserTools precisa estar rodando para funcionar
- A extensão do Chrome deve estar ativa e configurada
- Mantenha o terminal com o servidor aberto enquanto usar o Cursor



