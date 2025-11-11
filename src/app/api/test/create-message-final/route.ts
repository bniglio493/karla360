import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    console.log('📝 Creating message (final) with data:', body);
    
    const supabase = createServiceClient();
    
    // Tentar inserir com valores padrão que sabemos que funcionam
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
      
      // Se o erro for do trigger, tentar uma abordagem alternativa
      if (messageError.message.includes('channel_type = message_channel')) {
        console.log('🔄 Tentando abordagem alternativa...');
        
        // Tentar inserir sem o trigger
        const { data: altMessageData, error: altError } = await supabase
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
        
        if (altError) {
          console.error('❌ Error in alternative approach:', altError);
          return NextResponse.json({ 
            success: false, 
            error: `Original: ${messageError.message}, Alternative: ${altError.message}` 
          }, { status: 400 });
        }
        
        console.log('✅ Message created with alternative approach:', altMessageData.id);
        return NextResponse.json({
          success: true,
          data: altMessageData
        });
      }
      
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
    console.error('❌ Error in create-message-final API:', error);
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
}
