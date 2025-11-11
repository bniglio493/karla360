import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('📨 Webhook WhatsApp recebido:', JSON.stringify(body, null, 2));

    // Verificar se é uma mensagem válida
    if (!body.messages || !Array.isArray(body.messages)) {
      return NextResponse.json({ error: 'Formato inválido' }, { status: 400 });
    }

    // Processar cada mensagem
    for (const message of body.messages) {
      await processWebhookMessage(message);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('❌ Erro no webhook WhatsApp:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  // Verificação de webhook (se necessário)
  const mode = request.nextUrl.searchParams.get('hub.mode');
  const token = request.nextUrl.searchParams.get('hub.verify_token');
  const challenge = request.nextUrl.searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === process.env.WHATSAPP_WEBHOOK_TOKEN) {
    console.log('✅ Webhook verificado com sucesso');
    return new NextResponse(challenge);
  }

  return NextResponse.json({ error: 'Token inválido' }, { status: 403 });
}

async function processWebhookMessage(message: any) {
  try {
    const { from, id, timestamp, type, text, image, audio, video, document, location, contacts } = message;

    // Determinar tipo de mensagem e conteúdo
    let content = '';
    let messageType = 'text';
    let mediaUrl = '';

    if (text) {
      content = text.body;
      messageType = 'text';
    } else if (image) {
      content = image.caption || '[Imagem]';
      messageType = 'image';
      mediaUrl = image.link || '';
    } else if (audio) {
      content = '[Áudio]';
      messageType = 'audio';
      mediaUrl = audio.link || '';
    } else if (video) {
      content = video.caption || '[Vídeo]';
      messageType = 'video';
      mediaUrl = video.link || '';
    } else if (document) {
      content = document.caption || '[Documento]';
      messageType = 'document';
      mediaUrl = document.link || '';
    } else if (location) {
      content = '[Localização]';
      messageType = 'location';
    } else if (contacts) {
      content = '[Contato]';
      messageType = 'contact';
    }

    // Buscar ou criar conversa
    const conversation = await findOrCreateConversation(from);

    // Salvar mensagem
    await saveWebhookMessage({
      conversationId: conversation.id,
      whatsappMessageId: id,
      senderId: from,
      recipientId: process.env.WHATSAPP_PHONE_NUMBER || '',
      content,
      messageType,
      direction: 'inbound',
      status: 'sent',
      mediaUrl: mediaUrl || null,
      metadata: {
        timestamp,
        type,
        originalMessage: message
      }
    });

    // Atualizar conversa
    await updateConversation(conversation.id, {
      last_message_at: new Date(timestamp * 1000).toISOString(),
      last_message_content: content,
      unread_count: conversation.unread_count + 1
    });

    console.log(`✅ Mensagem processada: ${from} - ${content}`);
  } catch (error) {
    console.error('❌ Erro ao processar mensagem do webhook:', error);
  }
}

async function findOrCreateConversation(whatsappId: string) {
  try {
    // Buscar conversa existente
    const { data: existingConversation, error: findError } = await supabase
      .from('whatsapp_conversations')
      .select('*')
      .eq('whatsapp_id', whatsappId)
      .single();

    if (existingConversation && !findError) {
      return existingConversation;
    }

    // Criar nova conversa
    const phoneNumber = whatsappId.replace('@s.whatsapp.net', '');
    const { data: newConversation, error: createError } = await supabase
      .from('whatsapp_conversations')
      .insert({
        whatsapp_id: whatsappId,
        contact_phone: phoneNumber,
        status: 'active',
        unread_count: 0
      })
      .select()
      .single();

    if (createError) {
      throw new Error(`Erro ao criar conversa: ${createError.message}`);
    }

    return newConversation;
  } catch (error) {
    console.error('❌ Erro ao buscar/criar conversa:', error);
    throw error;
  }
}

async function saveWebhookMessage(messageData: any) {
  try {
    const { error } = await supabase
      .from('whatsapp_messages')
      .insert(messageData);

    if (error) {
      throw new Error(`Erro ao salvar mensagem: ${error.message}`);
    }
  } catch (error) {
    console.error('❌ Erro ao salvar mensagem do webhook:', error);
    throw error;
  }
}

async function updateConversation(conversationId: string, updates: any) {
  try {
    const { error } = await supabase
      .from('whatsapp_conversations')
      .update(updates)
      .eq('id', conversationId);

    if (error) {
      throw new Error(`Erro ao atualizar conversa: ${error.message}`);
    }
  } catch (error) {
    console.error('❌ Erro ao atualizar conversa:', error);
    throw error;
  }
}

