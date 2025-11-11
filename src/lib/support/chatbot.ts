import { ChatbotConfig, ChatbotMessage, KnowledgeBase, SupportTicket } from '@/types/support';

export class SupportChatbot {
  private config: ChatbotConfig;
  private knowledgeBase: KnowledgeBase[];

  constructor(config: ChatbotConfig, knowledgeBase: KnowledgeBase[] = []) {
    this.config = config;
    this.knowledgeBase = knowledgeBase;
  }

  async processMessage(
    message: string,
    userId: string,
    sessionId: string,
    version: 'corretor' | 'imobiliaria' | 'broker',
    previousAttempts: number = 0
  ): Promise<{
    response: string;
    shouldEscalate: boolean;
    ticketCreated?: SupportTicket;
  }> {
    try {
      // Se excedeu o número máximo de tentativas, escalar para humano
      if (previousAttempts >= this.config.max_attempts) {
        const ticket = await this.createSupportTicket(message, userId, version, previousAttempts);
        return {
          response: this.getEscalationMessage(),
          shouldEscalate: true,
          ticketCreated: ticket
        };
      }

      // Buscar na base de conhecimento
      const relevantKnowledge = this.findRelevantKnowledge(message, version);
      
      // Gerar resposta usando LLM
      const response = await this.generateResponse(message, relevantKnowledge, version, previousAttempts);
      
      return {
        response,
        shouldEscalate: false
      };
    } catch (error) {
      console.error('Erro ao processar mensagem do chatbot:', error);
      return {
        response: 'Desculpe, ocorreu um erro interno. Vou criar um ticket para nossa equipe de suporte resolver.',
        shouldEscalate: true,
        ticketCreated: await this.createSupportTicket(message, userId, version, previousAttempts)
      };
    }
  }

  private findRelevantKnowledge(message: string, version: string): KnowledgeBase[] {
    const keywords = message.toLowerCase().split(' ');
    
    return this.knowledgeBase.filter(kb => 
      kb.is_active && 
      (kb.version === version || kb.version === 'all') &&
      keywords.some(keyword => 
        kb.title.toLowerCase().includes(keyword) ||
        kb.content.toLowerCase().includes(keyword) ||
        kb.tags.some(tag => tag.toLowerCase().includes(keyword))
      )
    ).slice(0, 5); // Limitar a 5 resultados mais relevantes
  }

  private async generateResponse(
    message: string, 
    knowledge: KnowledgeBase[], 
    version: string,
    attempts: number
  ): Promise<string> {
    const systemPrompt = this.buildSystemPrompt(version, knowledge, attempts);
    
    // Aqui você integraria com a LLM configurada
    // Por enquanto, retornando uma resposta simulada
    return this.generateMockResponse(message, knowledge, version);
  }

  private buildSystemPrompt(version: string, knowledge: KnowledgeBase[], attempts: number): string {
    const basePrompt = this.config.system_prompt;
    const versionContext = this.getVersionContext(version);
    const knowledgeContext = knowledge.map(kb => `- ${kb.title}: ${kb.content}`).join('\n');
    
    return `${basePrompt}

CONTEXTO DA VERSÃO: ${versionContext}

BASE DE CONHECIMENTO RELEVANTE:
${knowledgeContext}

INSTRUÇÕES:
- Você é um assistente de suporte especializado na versão ${version}
- Esta é a tentativa ${attempts + 1} de ${this.config.max_attempts}
- Se não conseguir resolver, seja honesto e informe que criará um ticket
- Seja prestativo, claro e objetivo
- Use as informações da base de conhecimento quando relevante
`;
  }

  private getVersionContext(version: string): string {
    const contexts = {
      corretor: 'Sistema para corretores de imóveis - foco em vendas, leads, clientes e gestão de propriedades',
      imobiliaria: 'Sistema para imobiliárias - gestão completa de imóveis, equipe, vendas e locações',
      broker: 'Sistema para brokers - intermediação de negócios, networking e gestão de relacionamentos'
    };
    
    return contexts[version as keyof typeof contexts] || 'Sistema geral';
  }

  private generateMockResponse(message: string, knowledge: KnowledgeBase[], version: string): string {
    // Resposta simulada baseada no conhecimento encontrado
    if (knowledge.length > 0) {
      const kb = knowledge[0];
      return `Com base na sua pergunta sobre "${message}", encontrei esta informação na nossa base de conhecimento:

**${kb.title}**
${kb.content}

Isso responde sua dúvida? Se precisar de mais detalhes ou tiver outras perguntas, estarei aqui para ajudar!`;
    }

    // Respostas genéricas baseadas em palavras-chave
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('login') || lowerMessage.includes('acesso')) {
      return `Para problemas de login, verifique se:
1. Seu email está correto
2. Sua senha está correta
3. Você verificou a caixa de spam para emails de recuperação

Se ainda não conseguir acessar, posso criar um ticket para nossa equipe resolver.`;
    }
    
    if (lowerMessage.includes('pagamento') || lowerMessage.includes('billing')) {
      return `Para questões de pagamento e cobrança:
1. Verifique seu plano atual no menu Configurações > Assinatura
2. Confirme os dados de cobrança
3. Verifique se há pendências no cartão

Precisa de ajuda com algo específico sobre pagamentos?`;
    }

    return `Entendi sua pergunta sobre "${message}". Vou buscar informações mais específicas para te ajudar melhor. Pode me dar mais detalhes sobre o que exatamente você precisa?`;
  }

  private getEscalationMessage(): string {
    return `Entendo que não consegui resolver sua questão completamente. Vou criar um ticket de suporte para nossa equipe especializada entrar em contato com você em breve.

Você receberá um email com o número do ticket e acompanhamento da resolução. Obrigado pela paciência!`;
  }

  private async createSupportTicket(
    message: string, 
    userId: string, 
    version: string,
    attempts: number
  ): Promise<SupportTicket> {
    // Aqui você criaria o ticket no banco de dados
    // Por enquanto, retornando um mock
    return {
      id: `ticket_${Date.now()}`,
      user_id: userId,
      user_email: 'user@example.com',
      user_name: 'Usuário',
      subject: `Suporte via Chatbot - ${version}`,
      description: `Mensagem original: ${message}\n\nTentativas do chatbot: ${attempts}`,
      status: 'open',
      priority: 'medium',
      category: 'technical',
      version: version as 'corretor' | 'imobiliaria' | 'broker',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      chatbot_attempts: attempts,
      chatbot_responses: [],
      human_responses: [],
      tags: ['chatbot', 'escalated']
    };
  }
}
