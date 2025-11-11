import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status') || 'active';
    const search = searchParams.get('search') || '';

    const offset = (page - 1) * limit;

    // Construir query base
    let query = supabase
      .from('whatsapp_conversations')
      .select(`
        *,
        whatsapp_messages (
          id,
          content,
          message_type,
          direction,
          status,
          created_at
        )
      `)
      .eq('status', status)
      .order('last_message_at', { ascending: false })
      .range(offset, offset + limit - 1);

    // Adicionar filtro de busca se fornecido
    if (search) {
      query = query.or(`contact_name.ilike.%${search}%,contact_phone.ilike.%${search}%`);
    }

    const { data: conversations, error, count } = await query;

    if (error) {
      throw new Error(`Erro ao buscar conversas: ${error.message}`);
    }

    return NextResponse.json({
      conversations,
      pagination: {
        page,
        limit,
        total: count || 0,
        pages: Math.ceil((count || 0) / limit)
      }
    });
  } catch (error) {
    console.error('❌ Erro ao buscar conversas:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { whatsapp_id, contact_name, contact_phone } = body;

    if (!whatsapp_id) {
      return NextResponse.json({ error: 'whatsapp_id é obrigatório' }, { status: 400 });
    }

    // Verificar se conversa já existe
    const { data: existingConversation } = await supabase
      .from('whatsapp_conversations')
      .select('id')
      .eq('whatsapp_id', whatsapp_id)
      .single();

    if (existingConversation) {
      return NextResponse.json({ 
        error: 'Conversa já existe',
        conversation: existingConversation 
      }, { status: 409 });
    }

    // Criar nova conversa
    const { data: newConversation, error } = await supabase
      .from('whatsapp_conversations')
      .insert({
        whatsapp_id,
        contact_name,
        contact_phone,
        status: 'active',
        unread_count: 0
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao criar conversa: ${error.message}`);
    }

    return NextResponse.json({ conversation: newConversation });
  } catch (error) {
    console.error('❌ Erro ao criar conversa:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

