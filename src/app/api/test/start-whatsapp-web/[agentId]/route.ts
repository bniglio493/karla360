import { NextRequest, NextResponse } from 'next/server'
import { whatsappWebManager } from '@/lib/whatsapp-web/service'

export async function POST(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  try {
    const { agentId } = params
    
    // Get or create WhatsApp Web service instance
    const service = await whatsappWebManager.getInstance(agentId)
    
    if (!service) {
      return NextResponse.json(
        { error: 'WhatsApp Web service not found' },
        { status: 404 }
      )
    }

    // Start the service
    await service.start()
    
    return NextResponse.json({
      success: true,
      message: 'WhatsApp Web service started successfully'
    })
    
  } catch (error) {
    console.error('Error starting WhatsApp Web service:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

















