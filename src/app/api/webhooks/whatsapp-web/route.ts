import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { WhatsAppWebService } from '@/lib/whatsapp-web/service'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    console.log('📨 WhatsApp Web webhook received:', JSON.stringify(body, null, 2))
    
    // Process incoming message from WhatsApp Web
    if (body.type === 'message' && body.message) {
      console.log('🔄 Processing WhatsApp Web message...')
      try {
        await processWhatsAppWebMessage(body)
        console.log('✅ WhatsApp Web message processing completed')
      } catch (processError) {
        console.error('❌ Error in processWhatsAppWebMessage:', processError)
        console.error('❌ Process error details:', {
          message: processError.message,
          stack: processError.stack,
          name: processError.name
        })
      }
    } else {
      console.log('⚠️ Invalid message format:', body)
    }
    
    return new NextResponse('OK', { status: 200 })
  } catch (error) {
    console.error('❌ WhatsApp Web webhook error:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}

async function processWhatsAppWebMessage(data: any) {
  console.log('🔄 Starting processWhatsAppWebMessage with data:', data)
  
  try {
    const supabase = createServiceClient()
    console.log('✅ Supabase client created')
    
    const message = data.message
    const from = message.from
    const messageText = message.body || message.caption || ''
    const messageId = message.id
    const timestamp = message.timestamp
    
    console.log('📝 Processing WhatsApp Web message:', {
      from,
      messageText,
      messageId,
      timestamp
    })
    
    // Extract phone number from WhatsApp ID (remove @s.whatsapp.net)
    const phoneNumber = from.replace('@s.whatsapp.net', '')
    
    // Find or create contact
    console.log('🔍 Looking for existing contact with phone:', phoneNumber)
    let contact = null
    const { data: existingContact, error: findError } = await supabase
      .from('contacts')
      .select('*')
      .eq('phone', phoneNumber)
      .single()
    
    if (findError && findError.code !== 'PGRST116') {
      console.error('❌ Error finding contact:', findError)
      return
    }
    
    if (existingContact) {
      contact = existingContact
      console.log('✅ Contact found:', contact.id)
    } else {
      // Create new contact
      console.log('📝 Creating new contact for phone:', phoneNumber)
      const { data: newContact, error: createError } = await supabase
        .from('contacts')
        .insert({
          name: `WhatsApp ${phoneNumber}`, // Use phone number as name initially
          phone: phoneNumber,
          email: null,
          organization_id: '00000000-0000-0000-0000-000000000001', // Use real org ID
          created_by: '00000000-0000-0000-0000-000000000004',
          updated_by: '00000000-0000-0000-0000-000000000004',
        })
        .select()
        .single()
      
      if (createError) {
        console.error('❌ Error creating contact:', createError)
        return
      }
      contact = newContact
      console.log('✅ Contact created:', contact.id)
    }
    
    // Create message record
    console.log('📝 Creating message for contact:', contact.id)
    const { data: messageData, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: contact.organization_id,
        contact_id: contact.id,
        channel: 'WHATSAPP_WEB' as any,
        direction: 'INBOUND' as any,
        content: messageText,
        external_id: messageId,
        thread_id: phoneNumber,
        created_at: new Date(timestamp * 1000).toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004',
      })
      .select()
      .single()
    
    if (messageError) {
      console.error('❌ Error creating message:', messageError)
      return
    }
    
    console.log('✅ WhatsApp Web message processed successfully')
    
  } catch (error) {
    console.error('❌ Error processing WhatsApp Web message:', error)
    console.error('❌ Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    })
    throw error // Re-throw para capturar no try-catch externo
  }
}
