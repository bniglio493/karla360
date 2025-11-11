import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { WhatsAppService } from '@/lib/whatsapp/service'
import crypto from 'crypto'

const WHATSAPP_VERIFY_TOKEN = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN!
const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN!

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const mode = searchParams.get('hub.mode')
  const token = searchParams.get('hub.verify_token')
  const challenge = searchParams.get('hub.challenge')

  if (mode === 'subscribe' && token === WHATSAPP_VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 })
  }

  return new NextResponse('Forbidden', { status: 403 })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Verify webhook signature
    const signature = request.headers.get('x-hub-signature-256')
    if (!signature) {
      return new NextResponse('Missing signature', { status: 401 })
    }

    const expectedSignature = crypto
      .createHmac('sha256', WHATSAPP_ACCESS_TOKEN)
      .update(JSON.stringify(body))
      .digest('hex')

    if (signature !== `sha256=${expectedSignature}`) {
      return new NextResponse('Invalid signature', { status: 401 })
    }

    // Process webhook events
    if (body.object === 'whatsapp_business_account') {
      for (const entry of body.entry) {
        for (const change of entry.changes) {
          if (change.field === 'messages') {
            await processWhatsAppMessages(change.value)
          }
        }
      }
    }

    return new NextResponse('OK', { status: 200 })
  } catch (error) {
    console.error('WhatsApp webhook error:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}

async function processWhatsAppMessages(value: any) {
  const supabase = createServiceClient()
  
  try {
    // Get all active WhatsApp agents
    const { data: agents, error: agentsError } = await supabase
      .from('ai_agent_channels')
      .select(`
        agent_id,
        ai_agents!inner(*)
      `)
      .eq('channel_type', 'WHATSAPP_WEB')
      .eq('is_active', true)

    if (agentsError || !agents || agents.length === 0) {
      console.log('No active WhatsApp agents found')
      return
    }

    for (const message of value.messages || []) {
      const phoneNumber = message.from
      const messageText = message.text?.body || ''
      const messageId = message.id
      const timestamp = parseInt(message.timestamp) * 1000

      // Find or create contact
      const { data: contact, error: contactError } = await supabase
        .from('contacts')
        .select('*')
        .eq('phone', phoneNumber)
        .single()

      let contactId: string
      if (contactError || !contact) {
        // Create new contact
        const { data: newContact, error: createError } = await supabase
          .from('contacts')
          .insert({
            name: `WhatsApp ${phoneNumber}`,
            phone: phoneNumber,
            source: 'whatsapp',
            organization_id: value.metadata?.organization_id || 'default',
            created_by: '00000000-0000-0000-0000-000000000004',
            updated_by: '00000000-0000-0000-0000-000000000004',
          })
          .select()
          .single()

        if (createError) {
          console.error('Error creating contact:', createError)
          continue
        }
        contactId = newContact.id
      } else {
        contactId = contact.id
      }

      // Create message record
      const { error: messageError } = await supabase
        .from('messages')
        .insert({
          organization_id: contact?.organization_id || 'default',
          contact_id: contactId,
          channel: 'WHATSAPP',
          direction: 'INBOUND',
          content: messageText,
          external_id: messageId,
          thread_id: phoneNumber,
          created_at: new Date(timestamp).toISOString(),
          created_by: null,
        })

      if (messageError) {
        console.error('Error creating message:', messageError)
        continue
      }

      // Process with each active agent
      for (const agentChannel of agents) {
        const whatsappService = new WhatsAppService({
          phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
          accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
          verifyToken: process.env.WHATSAPP_VERIFY_TOKEN || '',
          webhookUrl: process.env.WHATSAPP_WEBHOOK_URL || ''
        })

        await whatsappService.processIncomingMessage(message, agentChannel.agent_id)
      }
    }
  } catch (error) {
    console.error('Error processing WhatsApp messages:', error)
  }
}

