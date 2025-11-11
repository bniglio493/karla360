import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { whatsappWebManager } from '@/lib/whatsapp-web/service'

export async function GET(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  try {
    const { agentId } = params
    const supabase = createServiceClient()
    
    // First try to get status from running service
    const service = await whatsappWebManager.getInstance(agentId)
    let status = service ? service.getStatus() : null
    
    // If no service or no QR code in memory, check database
    if (!status || !status.qrCode) {
      const { data: channel, error } = await supabase
        .from('ai_agent_channels')
        .select('config, is_active')
        .eq('agent_id', agentId)
        .eq('channel_type', 'WHATSAPP_WEB')
        .single()
      
      if (channel && channel.config) {
        const config = channel.config as any
        status = {
          isConnected: config.isConnected || false,
          qrCode: config.qrCode || undefined,
          phoneNumber: config.phoneNumber || undefined,
          error: config.error || undefined
        }
      }
    }
    
    if (!status) {
      return NextResponse.json(
        { error: 'WhatsApp Web service not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(status)
  } catch (error) {
    console.error('Error getting WhatsApp Web status:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  try {
    const { agentId } = params
    const { action } = await request.json()

    const service = await whatsappWebManager.getInstance(agentId)
    
    if (!service) {
      return NextResponse.json(
        { error: 'WhatsApp Web service not found' },
        { status: 404 }
      )
    }

    switch (action) {
      case 'start':
        await service.start()
        return NextResponse.json({ success: true, message: 'WhatsApp Web started' })
      
      case 'stop':
        await service.stop()
        await whatsappWebManager.stopInstance(agentId)
        return NextResponse.json({ success: true, message: 'WhatsApp Web stopped' })
      
      case 'send':
        const { to, message } = await request.json()
        const result = await service.sendMessage(to, message)
        return NextResponse.json(result)
      
      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error('Error handling WhatsApp Web request:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
