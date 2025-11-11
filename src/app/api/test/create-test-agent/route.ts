import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { agentId } = await request.json();

    if (!agentId) {
      return NextResponse.json({ error: 'agentId é obrigatório' }, { status: 400 });
    }

    // Simular criação de agente de teste
    const testAgent = {
      id: agentId,
      name: 'Agente WhatsApp Teste',
      description: 'Agente de teste para integração WhatsApp',
      organization_id: 'test-org-id',
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      message: 'Agente de teste criado com sucesso',
      agent: testAgent,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Erro ao criar agente de teste:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
