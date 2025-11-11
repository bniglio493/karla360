import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export const runtime = "nodejs"

// GET /api/contatos - Listar contatos
export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = (page - 1) * limit

    // Buscar contatos da tabela contacts
    const { data: contatos, error: contatosError } = await supabase
      .from('contacts')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (contatosError) {
      console.error('Erro ao buscar contatos:', contatosError)
      throw contatosError
    }

    // Buscar leads que têm nome, email E telefone (podem aparecer como contatos)
    const { data: leadsCompletos, error: leadsError } = await supabase
      .from('leads')
      .select('*')
      .not('full_name', 'is', null)
      .not('email', 'is', null)
      .not('phone_whatsapp', 'is', null)
      .neq('full_name', '')
      .neq('email', '')
      .neq('phone_whatsapp', '')
      .order('created_at', { ascending: false })

    if (leadsError) {
      console.error('Erro ao buscar leads completos:', leadsError)
      throw leadsError
    }

    // Converter leads completos para formato de contato
    const leadsAsContatos = leadsCompletos?.map(lead => ({
      id: `lead_${lead.id}`, // Prefixo para identificar que é um lead
      name: lead.full_name,
      email: lead.email,
      phone: lead.phone_whatsapp,
      source: lead.lead_source || 'Lead',
      tags: lead.tags || [],
      metadata: {
        ...lead.metadata,
        is_lead: true,
        lead_id: lead.id,
        lead_status: lead.status,
        search_objective: lead.search_objective,
        property_type: lead.property_type,
        min_price: lead.min_price,
        max_price: lead.max_price,
        location_interest: lead.location_interest,
        buyer_status: lead.buyer_status,
        purchase_timeline: lead.purchase_timeline,
        payment_method: lead.payment_method,
        specific_details: lead.specific_details,
        assigned_agent: lead.assigned_agent,
        pipeline_stage: lead.pipeline_stage,
        next_action: lead.next_action,
        follow_up_date: lead.follow_up_date
      },
      organization_id: lead.organization_id,
      created_by: lead.created_by,
      updated_by: lead.updated_by,
      created_at: lead.created_at,
      updated_at: lead.updated_at,
      is_active: true
    })) || []

    // Combinar contatos e leads completos
    const todosContatos = [...(contatos || []), ...leadsAsContatos]

    // Aplicar filtro de busca se fornecido
    let contatosFiltrados = todosContatos
    if (search) {
      const searchLower = search.toLowerCase()
      contatosFiltrados = todosContatos.filter(contato => 
        contato.name?.toLowerCase().includes(searchLower) ||
        contato.email?.toLowerCase().includes(searchLower) ||
        contato.phone?.toLowerCase().includes(searchLower)
      )
    }

    // Ordenar por data de criação (mais recentes primeiro)
    contatosFiltrados.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )

    // Aplicar paginação
    const total = contatosFiltrados.length
    const contatosPaginados = contatosFiltrados.slice(offset, offset + limit)

    return NextResponse.json({
      data: contatosPaginados,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Erro na API de contatos:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST /api/contatos - Criar contato
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, phone, source, tags, metadata } = body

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

    // Validação de telefone (formato básico)
    const phoneRegex = /^[\d\s\-\+\(\)]+$/
    if (!phoneRegex.test(phone)) {
      return NextResponse.json(
        { error: 'Telefone inválido' },
        { status: 400 }
      )
    }

    const supabase = createServiceClient()

    // Verificar se já existe contato com mesmo email ou telefone
    const { data: existingContact } = await supabase
      .from('contacts')
      .select('id, email, phone')
      .or(`email.eq.${email},phone.eq.${phone}`)
      .eq('is_active', true)
      .single()

    if (existingContact) {
      return NextResponse.json(
        { error: 'Já existe um contato com este email ou telefone' },
        { status: 409 }
      )
    }

    // Verificar se existe lead com mesmo email ou telefone
    // Se existir, sugerir converter o lead em contato
    const { data: existingLead } = await supabase
      .from('leads')
      .select('id, full_name, email, phone_whatsapp')
      .or(`email.eq.${email},phone_whatsapp.eq.${phone}`)
      .single()

    if (existingLead) {
      return NextResponse.json(
        { 
          error: 'Já existe um lead com este email ou telefone',
          suggestion: 'Considere converter o lead em contato ou use dados diferentes',
          lead_id: existingLead.id,
          lead_name: existingLead.full_name
        },
        { status: 409 }
      )
    }

    // Criar contato
    const { data: contato, error } = await supabase
      .from('contacts')
      .insert({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        source: source || 'manual',
        tags: tags || [],
        metadata: metadata || {},
        organization_id: '00000000-0000-0000-0000-000000000001', // ID da organização padrão
        created_by: '00000000-0000-0000-0000-000000000001', // ID do usuário padrão
        updated_by: '00000000-0000-0000-0000-000000000001',
        is_active: true
      })
      .select()
      .single()

    if (error) {
      console.error('Erro ao criar contato:', error)
      return NextResponse.json(
        { error: 'Erro ao criar contato' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      data: contato,
      message: 'Contato criado com sucesso'
    }, { status: 201 })
  } catch (error) {
    console.error('Erro na API de contatos:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
