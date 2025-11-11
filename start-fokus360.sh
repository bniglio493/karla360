#!/bin/bash

# ============================================
# INICIALIZAÇÃO RÁPIDA DO SISTEMA FOKUS360
# Sistema: Fokus360
# ============================================

# Cores
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}🚀 Iniciando Sistema Fokus360...${NC}"

# Verificar se estamos no diretório correto
if [ ! -f "package.json" ]; then
    echo -e "${YELLOW}⚠️ Execute este script a partir do diretório raiz do projeto${NC}"
    exit 1
fi

# Iniciar sistema com monitoramento automático
echo -e "${BLUE}📱 Iniciando WhatsApp WS-Bot com monitoramento...${NC}"
./scripts/smart-system-start.sh start

echo ""
echo -e "${GREEN}✅ Sistema iniciado com sucesso!${NC}"
echo ""
echo -e "${BLUE}📋 Comandos úteis:${NC}"
echo -e "  • Status: ${YELLOW}./scripts/smart-system-start.sh status${NC}"
echo -e "  • Parar:  ${YELLOW}./scripts/smart-system-start.sh stop${NC}"
echo -e "  • Reiniciar: ${YELLOW}./scripts/smart-system-start.sh restart${NC}"
echo ""
echo -e "${BLUE}🌐 URLs:${NC}"
echo -e "  • Sistema: ${YELLOW}http://localhost:3000${NC}"
echo -e "  • WhatsApp: ${YELLOW}http://localhost:8080${NC}"
echo ""
echo -e "${GREEN}🎉 Pronto para usar! O sistema agora se mantém automaticamente.${NC}"
