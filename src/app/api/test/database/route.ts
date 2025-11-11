import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    // Test basic database connection by querying a simple table
    const { data: testData, error: testError } = await supabase
      .from('organizations')
      .select('id')
      .limit(1)
    
    if (testError) {
      console.error('Error testing database connection:', testError)
      return NextResponse.json({ error: 'Database connection failed', details: testError.message }, { status: 500 })
    }
    
    // Test messages table
    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select('*')
      .limit(5)
    
    if (messagesError) {
      console.error('Error fetching messages:', messagesError)
      return NextResponse.json({ error: 'Messages table error', details: messagesError.message }, { status: 500 })
    }
    
    // Test conversations table
    const { data: conversations, error: conversationsError } = await supabase
      .from('conversations')
      .select('*')
      .limit(5)
    
    if (conversationsError) {
      console.error('Error fetching conversations:', conversationsError)
      return NextResponse.json({ error: 'Conversations table error', details: conversationsError.message }, { status: 500 })
    }
    
    // Test contacts table
    const { data: contacts, error: contactsError } = await supabase
      .from('contacts')
      .select('*')
      .limit(5)
    
    if (contactsError) {
      console.error('Error fetching contacts:', contactsError)
      return NextResponse.json({ error: 'Contacts table error', details: contactsError.message }, { status: 500 })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Database connection successful',
      data: {
        counts: {
          messages: messages?.length || 0,
          conversations: conversations?.length || 0,
          contacts: contacts?.length || 0
        },
        sample_data: {
          messages: messages || [],
          conversations: conversations || [],
          contacts: contacts || []
        }
      }
    })
    
  } catch (error) {
    console.error('Test endpoint error:', error)
    return NextResponse.json({ error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
