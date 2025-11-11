import { NextRequest, NextResponse } from 'next/server'

// Endpoint para buscar mídia do WhatsApp por external_id
export async function GET(
  req: NextRequest,
  { params }: { params: { external_id: string } }
) {
  try {
    const { external_id } = params
    
    // Aqui você pode implementar a lógica para buscar a mídia real
    // Por enquanto, retornamos um placeholder
    // Em produção, você faria uma consulta ao banco ou API do WhatsApp
    
    return new NextResponse('Mídia não encontrada', { status: 404 })
  } catch (error) {
    console.error('Erro ao buscar mídia:', error)
    return new NextResponse('Erro interno', { status: 500 })
  }
}













