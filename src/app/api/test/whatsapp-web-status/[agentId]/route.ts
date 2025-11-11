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
      console.log(`🔍 Checking database for agent: ${agentId}`)
      const { data: channel, error } = await supabase
        .from('ai_agent_channels')
        .select('*')
        .eq('agent_id', agentId)
        .eq('channel_type', 'WHATSAPP_WEB')
        .maybeSingle()
      
      console.log(`📊 Database query result:`, { channel, error })
      
      if (error) {
        console.error('Database error:', error)
        return NextResponse.json(
          { error: 'Database error' },
          { status: 500 }
        )
      }
      
      if (channel && channel.config) {
        const config = channel.config as any
        status = {
          isConnected: config.isConnected || false,
          qrCode: config.qrCode || undefined,
          phoneNumber: config.phoneNumber || undefined,
          error: config.error || undefined
        }
        console.log(`✅ Channel found, status:`, status)
      } else if (!channel) {
        console.log(`❌ Channel not found for agent: ${agentId}`)
        // Canal não existe, retornar erro para que seja criado
        return NextResponse.json(
          { error: 'WhatsApp Web service not found' },
          { status: 404 }
        )
      }
    }
    
    console.log(`🔍 Final status check:`, { status, hasStatus: !!status })
    
    if (!status) {
      console.log(`❌ No status found, returning 404`)
      return NextResponse.json(
        { error: 'WhatsApp Web service not found' },
        { status: 404 }
      )
    }

    console.log(`✅ Returning status:`, status)
    return NextResponse.json(status)
  } catch (error) {
    console.error('Error getting WhatsApp Web status:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
