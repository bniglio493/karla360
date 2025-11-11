import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('📝 Creating contact with data:', body);
    
    const supabase = createServiceClient();
    
    const { data: contact, error } = await supabase
      .from('contacts')
      .insert(body)
      .select()
      .single();
    
    if (error) {
      console.error('❌ Error creating contact:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    console.log('✅ Contact created:', contact);
    return NextResponse.json(contact);
    
  } catch (error) {
    console.error('❌ Error in create-contact API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
