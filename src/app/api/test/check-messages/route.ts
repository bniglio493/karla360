import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient();
    
    const { data: messages, error } = await supabase
      .from('messages')
      .select('id, content, contact_id, channel, direction, created_at')
      .order('created_at', { ascending: false })
      .limit(10);
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json(messages || []);
    
  } catch (error) {
    console.error('Error checking messages:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
