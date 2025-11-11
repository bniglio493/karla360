import { NextRequest, NextResponse } from 'next/server'
import { getActivePlan, getSubscriptions } from '@/lib/subscription-state'

// API funcional - modo desenvolvimento
export async function GET(request: NextRequest) {
  try {
    console.log('✅ [API] Acesso permitido - modo desenvolvimento')
    
    const activePlan = getActivePlan()
    const subscriptions = getSubscriptions()
    
    return NextResponse.json({
      success: true,
      subscriptions,
      active_subscription: activePlan,
      has_subscription: true,
      has_active_subscription: true,
      message: 'Assinatura ativa encontrada (modo demonstração)'
    })
  } catch (error) {
    console.error('❌ [API] Erro:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('✅ [API POST] Acesso permitido - modo desenvolvimento')
    
    const body = await request.json()
    console.log('📝 [API] Dados recebidos:', body)
    
    return NextResponse.json({
      success: true,
      message: 'Operação realizada com sucesso (modo desenvolvimento)',
      data: { id: `item_${Date.now()}`, ...body }
    })
  } catch (error) {
    console.error('❌ [API POST] Erro:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    console.log('✅ [API PUT] Acesso permitido - modo desenvolvimento')
    
    const body = await request.json()
    console.log('📝 [API] Dados recebidos:', body)
    
    return NextResponse.json({
      success: true,
      message: 'Atualização realizada com sucesso (modo desenvolvimento)',
      data: { id: `item_${Date.now()}`, ...body }
    })
  } catch (error) {
    console.error('❌ [API PUT] Erro:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    console.log('✅ [API DELETE] Acesso permitido - modo desenvolvimento')
    
    return NextResponse.json({
      success: true,
      message: 'Exclusão realizada com sucesso (modo desenvolvimento)'
    })
  } catch (error) {
    console.error('❌ [API DELETE] Erro:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
