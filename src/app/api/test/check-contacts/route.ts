import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient();
    
    // Usar service role para contornar RLS
    const { data: contacts, error } = await supabase
      .from('contacts')
      .select('id, name, phone, created_at')
      .eq('organization_id', '00000000-0000-0000-0000-000000000001')
      .order('created_at', { ascending: false })
      .limit(10);
    
    if (error) {
      console.error('Erro ao buscar contatos:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    console.log('Contatos encontrados:', contacts?.length || 0);
    return NextResponse.json(contacts || []);
    
  } catch (error) {
    console.error('Error checking contacts:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
