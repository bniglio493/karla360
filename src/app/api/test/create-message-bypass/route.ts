import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    console.log('📝 Creating message (bypass) with data:', body);
    
    const supabase = createServiceClient();
    
    // Tentar inserir sem usar o campo channel e direction que estão causando problema
    const { data: messageData, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: body.organization_id,
        contact_id: body.contact_id,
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
    
    console.log('✅ Message created successfully:', messageData.id);
    
    return NextResponse.json({
      success: true,
      data: messageData
    });
    
  } catch (error: any) {
    console.error('❌ Error in create-message-bypass API:', error);
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
}
