import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export const runtime = "nodejs"

// GET /api/contatos/[id] - Buscar contato por ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    if (!id) {
      return NextResponse.json(
        { error: 'ID do contato é obrigatório' },
        { status: 400 }
      )
    }

    const supabase = createServiceClient()

    const { data: contato, error } = await supabase
      .from('contacts')
      .select('*')
      .eq('id', id)
      .eq('is_active', true)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Contato não encontrado' },
          { status: 404 }
        )
      }
      console.error('Erro ao buscar contato:', error)
      return NextResponse.json(
        { error: 'Erro ao buscar contato' },
        { status: 500 }
      )
    }

    return NextResponse.json({ data: contato })
  } catch (error) {
    console.error('Erro na API de contatos:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// PUT /api/contatos/[id] - Atualizar contato
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const body = await request.json()
    const { name, email, phone, source, tags, metadata, is_active } = body

    if (!id) {
      return NextResponse.json(
        { error: 'ID do contato é obrigatório' },
        { status: 400 }
      )
    }

    // Validação dos campos obrigatórios
    if (!name || !email || !phone) {
      return NextResponse.json(
        { error: 'Nome, email e telefone são obrigatórios' },
        { status: 400 }
      )
    }

    // Validação de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Email inválido' },
        { status: 400 }
      )
    }

    // Validação de telefone
    const phoneRegex = /^[\d\s\-\+\(\)]+$/
    if (!phoneRegex.test(phone)) {
      return NextResponse.json(
        { error: 'Telefone inválido' },
        { status: 400 }
      )
    }

    const supabase = createServiceClient()

    // Verificar se contato existe
    const { data: existingContact } = await supabase
      .from('contacts')
      .select('id')
      .eq('id', id)
      .single()

    if (!existingContact) {
      return NextResponse.json(
        { error: 'Contato não encontrado' },
        { status: 404 }
      )
    }

    // Verificar se já existe outro contato com mesmo email ou telefone
    const { data: duplicateContact } = await supabase
      .from('contacts')
      .select('id, email, phone')
      .or(`email.eq.${email},phone.eq.${phone}`)
      .eq('is_active', true)
      .neq('id', id)
      .single()

    if (duplicateContact) {
      return NextResponse.json(
        { error: 'Já existe outro contato com este email ou telefone' },
        { status: 409 }
      )
    }

    // Atualizar contato
    const { data: contato, error } = await supabase
      .from('contacts')
      .update({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        source: source || 'manual',
        tags: tags || [],
        metadata: metadata || {},
        updated_by: '00000000-0000-0000-0000-000000000004',
        is_active: is_active !== undefined ? is_active : true,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Erro ao atualizar contato:', error)
      return NextResponse.json(
        { error: 'Erro ao atualizar contato' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      data: contato,
      message: 'Contato atualizado com sucesso'
    })
  } catch (error) {
    console.error('Erro na API de contatos:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// DELETE /api/contatos/[id] - Excluir contato (soft delete)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    if (!id) {
      return NextResponse.json(
        { error: 'ID do contato é obrigatório' },
        { status: 400 }
      )
    }

    const supabase = createServiceClient()

    // Verificar se contato existe
    const { data: existingContact } = await supabase
      .from('contacts')
      .select('id')
      .eq('id', id)
      .single()

    if (!existingContact) {
      return NextResponse.json(
        { error: 'Contato não encontrado' },
        { status: 404 }
      )
    }

    // Soft delete - marcar como inativo
    const { error } = await supabase
      .from('contacts')
      .update({
        is_active: false,
        updated_by: '00000000-0000-0000-0000-000000000004',
        updated_at: new Date().toISOString()
      })
      .eq('id', id)

    if (error) {
      console.error('Erro ao excluir contato:', error)
      return NextResponse.json(
        { error: 'Erro ao excluir contato' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: 'Contato excluído com sucesso'
    })
  } catch (error) {
    console.error('Erro na API de contatos:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
