import { NextRequest, NextResponse } from 'next/server'
import { updateActivePlan, getActivePlan } from '@/lib/subscription-state'

// POST /api/stripe/subscriptions/update-active - Atualizar plano ativo
export async function POST(request: NextRequest) {
  try {
    console.log('✅ [Update Active Plan] Atualizando plano ativo')
    
    const body = await request.json()
    const { planType, priceId } = body

    if (!planType || !priceId) {
      return NextResponse.json({ 
        error: 'planType e priceId são obrigatórios' 
      }, { status: 400 })
    }

    // Atualizar plano ativo usando estado compartilhado
    const updatedPlan = updateActivePlan(planType, priceId)

    return NextResponse.json({
      success: true,
      active_plan: updatedPlan,
      message: `Plano atualizado para ${planType} com sucesso`
    })
  } catch (error: any) {
    console.error('❌ [Update Active Plan] Erro:', error)
    return NextResponse.json(
      { error: error.message || 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// GET /api/stripe/subscriptions/update-active - Obter plano ativo atual
export async function GET(request: NextRequest) {
  try {
    console.log('✅ [Get Active Plan] Retornando plano ativo atual')
    
    const activePlan = getActivePlan()
    
    return NextResponse.json({
      success: true,
      active_plan: activePlan,
      message: 'Plano ativo obtido com sucesso'
    })
  } catch (error: any) {
    console.error('❌ [Get Active Plan] Erro:', error)
    return NextResponse.json(
      { error: error.message || 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
