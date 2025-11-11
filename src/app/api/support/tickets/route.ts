import { NextRequest, NextResponse } from 'next/server';
import { SupportTicket } from '@/types/support';

// Mock data - em produção, isso viria do banco de dados
let mockTickets: SupportTicket[] = [
  {
    id: '1',
    user_id: 'user1',
    user_email: 'cliente@email.com',
    user_name: 'João Silva',
    subject: 'Problema de login',
    description: 'Não consigo fazer login no sistema',
    status: 'open',
    priority: 'high',
    category: 'technical',
    version: 'corretor',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    chatbot_attempts: 3,
    chatbot_responses: ['Tente resetar a senha', 'Verifique o email'],
    human_responses: [],
    tags: ['login', 'urgente']
  },
  {
    id: '2',
    user_id: 'user2',
    user_email: 'imobiliaria@email.com',
    user_name: 'Maria Santos',
    subject: 'Dúvida sobre relatórios',
    description: 'Como gerar relatório de vendas?',
    status: 'in_progress',
    priority: 'medium',
    category: 'feature_request',
    version: 'imobiliaria',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    assigned_to: 'admin1',
    chatbot_attempts: 2,
    chatbot_responses: ['Acesse o menu Relatórios'],
    human_responses: ['Vou te ajudar com isso'],
    tags: ['relatórios', 'vendas']
  }
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const version = searchParams.get('version');
    const search = searchParams.get('search');

    let filteredTickets = [...mockTickets];

    // Aplicar filtros
    if (status && status !== 'all') {
      filteredTickets = filteredTickets.filter(ticket => ticket.status === status);
    }

    if (priority && priority !== 'all') {
      filteredTickets = filteredTickets.filter(ticket => ticket.priority === priority);
    }

    if (version && version !== 'all') {
      filteredTickets = filteredTickets.filter(ticket => ticket.version === version);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      filteredTickets = filteredTickets.filter(ticket =>
        ticket.subject.toLowerCase().includes(searchLower) ||
        ticket.description.toLowerCase().includes(searchLower) ||
        ticket.user_name.toLowerCase().includes(searchLower) ||
        ticket.user_email.toLowerCase().includes(searchLower)
      );
    }

    // Ordenar por data de criação (mais recentes primeiro)
    filteredTickets.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    return NextResponse.json({
      tickets: filteredTickets,
      total: filteredTickets.length
    });

  } catch (error) {
    console.error('Erro ao buscar tickets:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      user_id,
      user_email,
      user_name,
      subject,
      description,
      priority = 'medium',
      category = 'general',
      version,
      tags = []
    } = body;

    // Validações
    if (!user_id || !user_email || !user_name || !subject || !description || !version) {
      return NextResponse.json(
        { error: 'Campos obrigatórios não fornecidos' },
        { status: 400 }
      );
    }

    // Criar novo ticket
    const newTicket: SupportTicket = {
      id: `ticket_${Date.now()}`,
      user_id,
      user_email,
      user_name,
      subject,
      description,
      status: 'open',
      priority: priority as 'low' | 'medium' | 'high' | 'urgent',
      category: category as 'technical' | 'billing' | 'feature_request' | 'bug_report' | 'general',
      version: version as 'corretor' | 'imobiliaria' | 'broker',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      chatbot_attempts: 0,
      chatbot_responses: [],
      human_responses: [],
      tags
    };

    mockTickets.push(newTicket);

    // Em produção, salvar no banco de dados
    console.log('Novo ticket criado:', newTicket);

    return NextResponse.json({
      ticket: newTicket,
      message: 'Ticket criado com sucesso'
    }, { status: 201 });

  } catch (error) {
    console.error('Erro ao criar ticket:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { ticketId, updates } = body;

    if (!ticketId) {
      return NextResponse.json(
        { error: 'ID do ticket não fornecido' },
        { status: 400 }
      );
    }

    const ticketIndex = mockTickets.findIndex(ticket => ticket.id === ticketId);
    
    if (ticketIndex === -1) {
      return NextResponse.json(
        { error: 'Ticket não encontrado' },
        { status: 404 }
      );
    }

    // Atualizar ticket
    mockTickets[ticketIndex] = {
      ...mockTickets[ticketIndex],
      ...updates,
      updated_at: new Date().toISOString()
    };

    // Em produção, atualizar no banco de dados
    console.log('Ticket atualizado:', mockTickets[ticketIndex]);

    return NextResponse.json({
      ticket: mockTickets[ticketIndex],
      message: 'Ticket atualizado com sucesso'
    });

  } catch (error) {
    console.error('Erro ao atualizar ticket:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const ticketId = searchParams.get('id');

    if (!ticketId) {
      return NextResponse.json(
        { error: 'ID do ticket não fornecido' },
        { status: 400 }
      );
    }

    const ticketIndex = mockTickets.findIndex(ticket => ticket.id === ticketId);
    
    if (ticketIndex === -1) {
      return NextResponse.json(
        { error: 'Ticket não encontrado' },
        { status: 404 }
      );
    }

    // Remover ticket
    const deletedTicket = mockTickets.splice(ticketIndex, 1)[0];

    // Em produção, deletar do banco de dados
    console.log('Ticket deletado:', deletedTicket);

    return NextResponse.json({
      message: 'Ticket deletado com sucesso'
    });

  } catch (error) {
    console.error('Erro ao deletar ticket:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
