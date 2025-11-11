import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const conversationId = params.id;

    // Buscar conversa com mensagens
    const { data: conversation, error } = await supabase
      .from('whatsapp_conversations')
      .select(`
        *,
        whatsapp_messages (
          id,
          whatsapp_message_id,
          sender_id,
          recipient_id,
          content,
          message_type,
          direction,
          status,
          media_url,
          metadata,
          created_at
        )
      `)
      .eq('id', conversationId)
      .single();

    if (error) {
      throw new Error(`Erro ao buscar conversa: ${error.message}`);
    }

    if (!conversation) {
      return NextResponse.json({ error: 'Conversa não encontrada' }, { status: 404 });
    }

    return NextResponse.json({ conversation });
  } catch (error) {
    console.error('❌ Erro ao buscar conversa:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const conversationId = params.id;
    const body = await request.json();
    const { status, contact_name, contact_phone } = body;

    // Atualizar conversa
    const { data: updatedConversation, error } = await supabase
      .from('whatsapp_conversations')
      .update({
        status,
        contact_name,
        contact_phone,
        updated_at: new Date().toISOString()
      })
      .eq('id', conversationId)
      .select()
      .single();

    if (error) {
      throw new Error(`Erro ao atualizar conversa: ${error.message}`);
    }

    return NextResponse.json({ conversation: updatedConversation });
  } catch (error) {
    console.error('❌ Erro ao atualizar conversa:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const conversationId = params.id;

    // Deletar conversa (cascade deletará as mensagens)
    const { error } = await supabase
      .from('whatsapp_conversations')
      .delete()
      .eq('id', conversationId);

    if (error) {
      throw new Error(`Erro ao deletar conversa: ${error.message}`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('❌ Erro ao deletar conversa:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

