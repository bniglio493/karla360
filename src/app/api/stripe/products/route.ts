import { NextRequest, NextResponse } from 'next/server'
import { cachedStripeProducts } from '@/lib/cache/stripe-cache'

// API Stripe funcional - modo desenvolvimento
export async function GET(request: NextRequest) {
  try {
    console.log('✅ [Stripe API] Acesso permitido - modo desenvolvimento')
    
    // Dados mock para desenvolvimento
    const mockData = {
      id: `stripe_${Date.now()}`,
      object: 'list',
      data: [],
      has_more: false,
      url: '/v1/stripe/items'
    }
    
    return NextResponse.json({
      success: true,
      data: mockData,
      message: 'API Stripe funcionando - modo desenvolvimento'
    })
  } catch (error) {
    console.error('❌ [Stripe API] Erro:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('✅ [Stripe API POST] Acesso permitido - modo desenvolvimento')
    
    const body = await request.json()
    console.log('📝 [Stripe API] Dados recebidos:', body)
    
    // Simular operação Stripe
    const mockResult = {
      id: `stripe_${Date.now()}`,
      object: 'stripe_object',
      created: Math.floor(Date.now() / 1000),
      ...body
    }
    
    return NextResponse.json({
      success: true,
      data: mockResult,
      message: 'Operação Stripe realizada com sucesso (modo desenvolvimento)'
    })
  } catch (error) {
    console.error('❌ [Stripe API POST] Erro:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    console.log('✅ [Stripe API PUT] Acesso permitido - modo desenvolvimento')
    
    const body = await request.json()
    console.log('📝 [Stripe API] Dados recebidos:', body)
    
    const mockResult = {
      id: `stripe_${Date.now()}`,
      object: 'stripe_object',
      updated: Math.floor(Date.now() / 1000),
      ...body
    }
    
    return NextResponse.json({
      success: true,
      data: mockResult,
      message: 'Atualização Stripe realizada com sucesso (modo desenvolvimento)'
    })
  } catch (error) {
    console.error('❌ [Stripe API PUT] Erro:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    console.log('✅ [Stripe API DELETE] Acesso permitido - modo desenvolvimento')
    
    return NextResponse.json({
      success: true,
      message: 'Exclusão Stripe realizada com sucesso (modo desenvolvimento)'
    })
  } catch (error) {
    console.error('❌ [Stripe API DELETE] Erro:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
