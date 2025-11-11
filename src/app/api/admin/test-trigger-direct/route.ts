import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({ connectionString: dbUrl })
    const client = await pool.connect()
    const supabase = createServiceClient()

    try {
      // 1. Criar contato de teste
      const testPhone = `+551199888${Date.now().toString().slice(-3)}`
      
      const { data: org } = await supabase
        .from('organizations')
        .select('id')
        .limit(1)
        .maybeSingle()

      let contactId: string
      const { data: existingContact } = await supabase
        .from('contacts')
        .select('id')
        .eq('phone', testPhone)
        .maybeSingle()

      if (existingContact) {
        contactId = existingContact.id
        // Deletar lead existente se houver
        await supabase.from('leads').delete().or(`phone_whatsapp.eq.${testPhone},contact_id.eq.${contactId}`)
      } else {
        const { data: newContact } = await supabase
          .from('contacts')
          .insert({
            phone: testPhone,
            name: `Teste ${Date.now()}`,
            organization_id: org?.id || '00000000-0000-0000-0000-000000000001',
            created_by: '00000000-0000-0000-0000-000000000004',
            updated_by: '00000000-0000-0000-0000-000000000004'
          })
          .select('id')
          .single()
        
        if (!newContact) throw new Error('Erro ao criar contato')
        contactId = newContact.id
      }

      // 2. Inserir mensagem DIRETAMENTE via SQL (bypass Supabase client)
      const externalId = `test-direct-${Date.now()}`
      const orgId = org?.id || '00000000-0000-0000-0000-000000000001'
      
      console.log('📨 Inserindo mensagem via SQL direto...')
      
      const { rows: msgRows } = await client.query(`
        INSERT INTO messages (
          contact_id,
          external_id,
          content,
          channel,
          direction,
          thread_id,
          organization_id,
          created_by,
          updated_by
        ) VALUES (
          $1::UUID,
          $2::TEXT,
          $3::TEXT,
          'WHATSAPP'::channel_enum,
          'INBOUND'::message_direction_enum,
          $4::TEXT,
          $5::UUID,
          '00000000-0000-0000-0000-000000000004'::UUID,
          '00000000-0000-0000-0000-000000000004'::UUID
        )
        RETURNING id, direction, channel;
      `, [contactId, externalId, `Teste direto ${new Date().toISOString()}`, testPhone, orgId])

      console.log('✅ Mensagem inserida:', msgRows[0])

      // 3. Aguardar 1 segundo
      await new Promise(resolve => setTimeout(resolve, 1000))

      // 4. Verificar se lead foi criado
      const { data: lead } = await supabase
        .from('leads')
        .select('id, phone_whatsapp, full_name, pipeline_stage, source, lead_source')
        .or(`phone_whatsapp.eq.${testPhone},contact_id.eq.${contactId}`)
        .maybeSingle()

      // 5. Verificar logs do PostgreSQL (se disponível)
      const { rows: funcCheck } = await client.query(`
        SELECT 
          proname,
          prosecdef as has_security_definer
        FROM pg_proc 
        WHERE proname = 'auto_create_lead_from_message'
      `)

      return NextResponse.json({
        success: true,
        test: {
          contact: { id: contactId, phone: testPhone },
          message: msgRows[0],
          lead: lead || null,
          leadCreated: !!lead,
          function: funcCheck[0] || null
        },
        conclusion: lead 
          ? '✅ Lead criado! Trigger está funcionando!' 
          : '❌ Lead NÃO foi criado. Verifique os logs do PostgreSQL para ver os RAISE NOTICE do trigger.'
      })

    } finally {
      client.release()
    }
  } catch (error: any) {
    console.error('❌ Erro:', error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || String(error),
        code: error?.code,
        detail: error?.detail
      },
      { status: 500 }
    )
  }
}




