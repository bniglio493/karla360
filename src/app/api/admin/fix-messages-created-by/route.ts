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
      // 1. Buscar um user_id válido (primeiro usuário disponível)
      const { data: users } = await supabase
        .from('users')
        .select('id')
        .limit(1)

      let validUserId = '00000000-0000-0000-0000-000000000004'

      if (users && users.length > 0) {
        validUserId = users[0].id
        console.log('✅ Usando user_id válido:', validUserId)
      } else {
        // Criar um usuário sistema se não existir
        const { data: newUser, error: userErr } = await supabase
          .from('users')
          .insert({
            id: '00000000-0000-0000-0000-000000000004',
            email: 'system@fokus360.com',
            full_name: 'Sistema',
            role: 'ADMIN'
          })
          .select('id')
          .single()

        if (!userErr && newUser) {
          validUserId = newUser.id
          console.log('✅ Usuário sistema criado:', validUserId)
        } else {
          console.warn('⚠️ Erro ao criar usuário sistema:', userErr)
          // Tentar usar o primeiro usuário de auth.users
          const { rows: authUsers } = await client.query(`
            SELECT id FROM auth.users LIMIT 1
          `)
          if (authUsers.length > 0) {
            validUserId = authUsers[0].id
            console.log('✅ Usando primeiro usuário de auth.users:', validUserId)
          }
        }
      }

      // 2. Verificar se esse UUID existe na tabela users
      const { rows: checkUser } = await client.query(`
        SELECT id FROM users WHERE id = $1
      `, [validUserId])

      if (checkUser.length === 0) {
        // Criar o usuário se não existir
        await client.query(`
          INSERT INTO users (id, email, full_name, role, created_at, updated_at)
          VALUES ($1, 'system@fokus360.com', 'Sistema', 'ADMIN', NOW(), NOW())
          ON CONFLICT (id) DO NOTHING
        `, [validUserId])
        console.log('✅ Usuário sistema criado/verificado:', validUserId)
      }

      return NextResponse.json({
        success: true,
        validUserId,
        message: `✅ Usuário válido para created_by: ${validUserId}. Use este UUID na API de ingest.`
      })

    } finally {
      client.release()
    }
  } catch (error: any) {
    console.error('❌ Erro:', error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || String(error)
      },
      { status: 500 }
    )
  }
}




