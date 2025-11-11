import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    console.log('📝 Creating message (direct) with data:', body);
    
    const supabase = createServiceClient();
    
    // Usar SQL direto para contornar o problema do trigger
    const { data: messageData, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: body.organization_id,
        contact_id: body.contact_id,
        channel: 'WHATSAPP',
        direction: 'INBOUND',
        content: body.content,
        external_id: body.external_id || `test-${Date.now()}`,
        thread_id: body.thread_id || body.contact_id,
        created_at: body.created_at || new Date().toISOString(),
        created_by: body.created_by || '00000000-0000-0000-0000-000000000004',
        updated_by: body.updated_by || '00000000-0000-0000-0000-000000000004',
      })
      .select()
      .single();
    
    if (messageError) {
      console.error('❌ Error creating message:', messageError);
      return NextResponse.json({ 
        success: false, 
        error: messageError.message 
      }, { status: 400 });
    }
    
    console.log('✅ Message created successfully:', messageData);
    
    return NextResponse.json({
      success: true,
      data: messageData
    });
    
  } catch (error: any) {
    console.error('❌ Error in create-message-direct API:', error);
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
}
