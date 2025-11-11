import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe/server'

// DELETE /api/stripe/payment-methods/[id] - Remover método de pagamento
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log('✅ [Stripe Payment Methods DELETE] Integração real com Stripe')
    
    const { id: paymentMethodId } = params
    
    if (!paymentMethodId) {
      return NextResponse.json({ 
        error: 'ID do método de pagamento é obrigatório' 
      }, { status: 400 })
    }

    // Desanexar e deletar método de pagamento no Stripe
    await stripe.paymentMethods.detach(paymentMethodId)
    
    return NextResponse.json({
      success: true,
      message: 'Método de pagamento removido com sucesso'
    })
    
  } catch (error: any) {
    console.error('❌ [Stripe Payment Methods DELETE] Erro:', error)
    return NextResponse.json(
      { error: error.message || 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
