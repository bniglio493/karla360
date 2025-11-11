import { NextRequest, NextResponse } from 'next/server'

// GET /api/stripe/customers/me - Buscar dados do cliente (VERSÃO FUNCIONAL)
export async function GET(request: NextRequest) {
  try {
    console.log('✅ [Stripe Customers Me] Acesso permitido - modo desenvolvimento')
    
    // Dados mock do cliente para desenvolvimento
    const mockCustomer = {
      id: 'cus_dev_123',
      email: 'dev@fokus360.com',
      name: 'Cliente Desenvolvimento',
      created: Math.floor(Date.now() / 1000),
      subscription: {
        id: 'sub_dev_123',
        status: 'active',
        current_period_start: Math.floor(Date.now() / 1000),
        current_period_end: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60),
        cancel_at_period_end: false
      }
    }
    
    return NextResponse.json({
      success: true,
      customer: mockCustomer,
      message: 'Cliente carregado com sucesso (modo desenvolvimento)'
    })
    
  } catch (error) {
    console.error('❌ [Stripe Customers Me] Erro:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// PUT /api/stripe/customers/me - Atualizar dados do cliente (VERSÃO FUNCIONAL)
export async function PUT(request: NextRequest) {
  try {
    console.log('✅ [Stripe Customers Me PUT] Acesso permitido - modo desenvolvimento')
    
    const body = await request.json()
    console.log('📝 [Stripe Customers Me] Dados recebidos:', body)
    
    // Simular atualização do cliente
    const updatedCustomer = {
      id: 'cus_dev_123',
      email: body.email || 'dev@fokus360.com',
      name: body.name || 'Cliente Desenvolvimento',
      updated: Math.floor(Date.now() / 1000),
      ...body
    }
    
    return NextResponse.json({
      success: true,
      customer: updatedCustomer,
      message: 'Cliente atualizado com sucesso (modo desenvolvimento)'
    })
    
  } catch (error) {
    console.error('❌ [Stripe Customers Me PUT] Erro:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}