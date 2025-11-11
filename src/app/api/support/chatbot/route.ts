import { NextRequest, NextResponse } from 'next/server';
import { SupportChatbot } from '@/lib/support/chatbot';
import { ChatbotConfig, KnowledgeBase } from '@/types/support';

// Mock data - em produção, isso viria do banco de dados
const mockConfig: ChatbotConfig = {
  id: '1',
  name: 'Suporte IA Fokus360',
  llm_provider: 'openai',
  llm_model: 'gpt-4',
  api_key: process.env.OPENAI_API_KEY || '',
  max_attempts: 3,
  temperature: 0.7,
  max_tokens: 1000,
  system_prompt: `Você é um assistente de suporte especializado do sistema Fokus360. 
  Seu objetivo é ajudar usuários com dúvidas sobre o sistema, resolver problemas técnicos e fornecer orientações.
  Seja sempre prestativo, claro e objetivo. Se não conseguir resolver uma questão após algumas tentativas, 
  seja honesto e informe que criará um ticket para a equipe de suporte humano.`,
  is_active: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
};

const mockKnowledgeBase: KnowledgeBase[] = [
  {
    id: '1',
    title: 'Como fazer login no sistema',
    content: 'Para fazer login, acesse a página inicial e clique em "Entrar". Use seu email e senha cadastrados. Se esqueceu a senha, clique em "Esqueci minha senha" e siga as instruções enviadas por email.',
    category: 'authentication',
    version: 'all',
    tags: ['login', 'acesso', 'senha'],
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '2',
    title: 'Gestão de leads - Corretor',
    content: 'Na versão Corretor, você pode gerenciar seus leads através do menu "Leads". Lá você pode adicionar novos leads, editar informações, definir status e acompanhar o progresso das negociações.',
    category: 'leads',
    version: 'corretor',
    tags: ['leads', 'clientes', 'vendas'],
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '3',
    title: 'Gestão de imóveis - Imobiliária',
    content: 'Na versão Imobiliária, acesse o menu "Imóveis" para cadastrar, editar e gerenciar seu portfólio. Você pode adicionar fotos, descrições, preços e status de disponibilidade.',
    category: 'properties',
    version: 'imobiliaria',
    tags: ['imóveis', 'portfólio', 'cadastro'],
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '4',
    title: 'Networking e relacionamentos - Broker',
    content: 'Na versão Broker, use o menu "Rede" para gerenciar seus contatos e relacionamentos. Você pode adicionar novos contatos, categorizar por tipo de negócio e acompanhar interações.',
    category: 'networking',
    version: 'broker',
    tags: ['networking', 'contatos', 'relacionamentos'],
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '5',
    title: 'Problemas de pagamento',
    content: 'Se você está com problemas de pagamento, verifique: 1) Se o cartão não expirou, 2) Se há limite disponível, 3) Se os dados estão corretos. Acesse Configurações > Assinatura para gerenciar pagamentos.',
    category: 'billing',
    version: 'all',
    tags: ['pagamento', 'cobrança', 'cartão'],
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export async function POST(request: NextRequest) {
  try {
    const { message, userId, sessionId, version } = await request.json();

    if (!message || !userId || !sessionId || !version) {
      return NextResponse.json(
        { error: 'Parâmetros obrigatórios não fornecidos' },
        { status: 400 }
      );
    }

    // Buscar configuração ativa do chatbot
    const activeConfig = mockConfig.is_active ? mockConfig : null;
    
    if (!activeConfig) {
      return NextResponse.json(
        { error: 'Chatbot não está ativo' },
        { status: 503 }
      );
    }

    // Buscar mensagens anteriores da sessão para contar tentativas
    // Em produção, isso viria do banco de dados
    const previousAttempts = 0; // Mock - implementar busca real

    // Criar instância do chatbot
    const chatbot = new SupportChatbot(activeConfig, mockKnowledgeBase);

    // Processar mensagem
    const result = await chatbot.processMessage(
      message,
      userId,
      sessionId,
      version,
      previousAttempts
    );

    // Salvar mensagem no banco de dados (mock)
    const messageId = `msg_${Date.now()}`;
    console.log('Mensagem salva:', {
      id: messageId,
      userId,
      sessionId,
      message,
      response: result.response,
      version,
      attempts: previousAttempts + 1,
      escalated: result.shouldEscalate
    });

    return NextResponse.json({
      response: result.response,
      shouldEscalate: result.shouldEscalate,
      attempts: previousAttempts + 1,
      ticketId: result.ticketCreated?.id
    });

  } catch (error) {
    console.error('Erro na API do chatbot:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'active',
    version: '1.0.0',
    config: mockConfig
  });
}
