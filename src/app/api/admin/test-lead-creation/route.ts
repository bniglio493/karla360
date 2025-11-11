import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

/**
 * API para testar criação automática de leads
 * Simula uma mensagem INBOUND e verifica se o lead é criado automaticamente
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient();
    const { phone, email, channel = 'WHATSAPP' } = await request.json().catch(() => ({}));

    if (!phone && !email) {
      return NextResponse.json({
        ok: false,
        error: 'É necessário fornecer phone OU email'
      }, { status: 400 });
    }

    console.log('🧪 [TEST] Testando criação automática de lead...', { phone, email, channel });

    // Buscar organização padrão
    const { data: org } = await supabase
      .from('organizations')
      .select('id')
      .limit(1)
      .maybeSingle();

    if (!org) {
      return NextResponse.json({
        ok: false,
        error: 'Nenhuma organização encontrada'
      }, { status: 500 });
    }

    // Buscar usuário sistema
    const systemUserId = '00000000-0000-0000-0000-000000000004';
    const { data: systemUser } = await supabase
      .from('users')
      .select('id')
      .eq('id', systemUserId)
      .maybeSingle();

    if (!systemUser) {
      return NextResponse.json({
        ok: false,
        error: 'Usuário sistema não encontrado'
      }, { status: 500 });
    }

    // Verificar se já existe lead antes
    const { data: existingLeadBefore } = await supabase
      .from('leads')
      .select('id, phone_whatsapp, email, pipeline_stage')
      .or(`${phone ? `phone_whatsapp.eq.${phone}` : ''}${phone && email ? ',' : ''}${email ? `email.eq.${email}` : ''}`)
      .eq('organization_id', org.id)
      .maybeSingle();

    if (existingLeadBefore) {
      return NextResponse.json({
        ok: true,
        message: 'Lead já existe',
        lead: existingLeadBefore,
        action: 'skipped'
      });
    }

    // Criar mensagem INBOUND (isso deve disparar o trigger)
    const testPhone = phone || '+5511999999999';
    const testEmail = email || null;
    const testName = `Teste ${Date.now()}`;

    console.log('📨 [TEST] Criando contato de teste...', {
      phone: testPhone,
      email: testEmail,
      orgId: org.id
    });

    // ✅ SEMPRE criar contato primeiro (como funciona na API real)
    const { data: testContact, error: contactError } = await supabase
      .from('contacts')
      .insert({
        phone: testPhone,
        name: testName,
        email: testEmail,
        organization_id: org.id,
        created_by: systemUserId,
        updated_by: systemUserId
      })
      .select('id')
      .single();

    if (contactError || !testContact) {
      console.error('❌ [TEST] Erro ao criar contato:', contactError);
      return NextResponse.json({
        ok: false,
        error: 'Erro ao criar contato de teste',
        details: contactError
      }, { status: 500 });
    }

    console.log('✅ [TEST] Contato criado:', testContact.id);
    console.log('📨 [TEST] Inserindo mensagem de teste...', {
      phone: testPhone,
      contactId: testContact.id,
      channel,
      orgId: org.id
    });

    const { data: message, error: messageError } = await supabase
      .from('messages')
      .insert({
        external_id: `test-${Date.now()}`,
        channel: channel as any,
        direction: 'INBOUND' as any,
        content: 'Mensagem de teste para criação de lead',
        thread_id: testPhone,
        organization_id: org.id,
        contact_id: testContact.id, // ✅ CONTATO OBRIGATÓRIO
        created_by: systemUserId,
        updated_by: systemUserId,
        status: 'SENT' as any // ✅ Especificar explicitamente para evitar problemas de tipo
      })
      .select('id, direction, channel, contact_id')
      .single();

    if (messageError) {
      console.error('❌ [TEST] Erro ao inserir mensagem:', messageError);
      return NextResponse.json({
        ok: false,
        error: 'Erro ao inserir mensagem',
        details: messageError
      }, { status: 500 });
    }

    console.log('✅ [TEST] Mensagem inserida:', message.id);

    // Aguardar 1 segundo para o trigger executar
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Verificar se lead foi criado
    const { data: leadCreated, error: leadError } = await supabase
      .from('leads')
      .select('id, phone_whatsapp, email, full_name, pipeline_stage, lead_source, created_at')
      .or(`${testPhone ? `phone_whatsapp.eq.${testPhone}` : ''}${testPhone && testEmail ? ',' : ''}${testEmail ? `email.eq.${testEmail}` : ''}`)
      .eq('organization_id', org.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (leadError) {
      console.error('❌ [TEST] Erro ao verificar lead:', leadError);
    }

    if (leadCreated) {
      console.log('✅ [TEST] Lead criado pelo trigger:', leadCreated);
      return NextResponse.json({
        ok: true,
        message: 'Lead criado automaticamente pelo trigger!',
        lead: leadCreated,
        messageId: message.id,
        pipeline_stage: leadCreated.pipeline_stage,
        expected_stage: 'new',
        is_correct: leadCreated.pipeline_stage === 'new'
      });
    } else {
      console.warn('⚠️ [TEST] Lead NÃO foi criado pelo trigger');
      return NextResponse.json({
        ok: false,
        message: 'Lead NÃO foi criado pelo trigger',
        messageId: message.id,
        warning: 'O trigger pode não estar funcionando corretamente'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('❌ [TEST] Erro crítico:', error);
    return NextResponse.json({
      ok: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
