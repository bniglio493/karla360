import { NextRequest, NextResponse } from 'next/server'
import { withAuthMiddleware, AuthContext } from '@/lib/auth/api-middleware'

// GET /api/properties - Listar propriedades
export const GET = withAuthMiddleware(async (request: NextRequest, { user, supabase }: AuthContext) => {
  try {
    console.log('✅ [Properties API] Usuário autenticado:', user.id)
    
    // Usar organization_id já obtido na autenticação
    const organizationId = user.organization_id

    // Parâmetros de query
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const type = searchParams.get('type') || ''
    const purpose = searchParams.get('purpose') || ''
    const city = searchParams.get('city') || ''
    const state = searchParams.get('state') || ''
    const neighborhood = searchParams.get('neighborhood') || ''
    const zipCode = searchParams.get('zipCode') || ''
    
    // Filtros numéricos
    const minPrice = searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : null
    const maxPrice = searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : null
    const minArea = searchParams.get('minArea') ? parseFloat(searchParams.get('minArea')!) : null
    const maxArea = searchParams.get('maxArea') ? parseFloat(searchParams.get('maxArea')!) : null
    const minBedrooms = searchParams.get('minBedrooms') ? parseInt(searchParams.get('minBedrooms')!) : null
    const maxBedrooms = searchParams.get('maxBedrooms') ? parseInt(searchParams.get('maxBedrooms')!) : null
    const minBathrooms = searchParams.get('minBathrooms') ? parseInt(searchParams.get('minBathrooms')!) : null
    const maxBathrooms = searchParams.get('maxBathrooms') ? parseInt(searchParams.get('maxBathrooms')!) : null
    const minParking = searchParams.get('minParking') ? parseInt(searchParams.get('minParking')!) : null
    const maxParking = searchParams.get('maxParking') ? parseInt(searchParams.get('maxParking')!) : null
    
    // Ordenação
    const sortBy = searchParams.get('sortBy') || 'created_at'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    const from = (page - 1) * limit
    const to = from + limit - 1

    // Query base
    let query = supabase
      .from('properties')
      .select('*', { count: 'exact' })
      .eq('organization_id', organizationId)

    // Filtros de texto
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%,street.ilike.%${search}%,neighborhood.ilike.%${search}%`)
    }

    if (status) {
      query = query.eq('status', status)
    }

    if (type) {
      query = query.eq('type', type)
    }

    if (purpose) {
      query = query.eq('purpose', purpose)
    }

    // Filtros de localização
    if (city) {
      query = query.ilike('city', `%${city}%`)
    }

    if (state) {
      query = query.ilike('state', `%${state}%`)
    }

    if (neighborhood) {
      query = query.ilike('neighborhood', `%${neighborhood}%`)
    }

    if (zipCode) {
      query = query.ilike('zip_code', `%${zipCode}%`)
    }

    // Filtros numéricos - Preço
    if (minPrice !== null) {
      query = query.or(`sale_price.gte.${minPrice},rent_price.gte.${minPrice}`)
    }

    if (maxPrice !== null) {
      query = query.or(`sale_price.lte.${maxPrice},rent_price.lte.${maxPrice}`)
    }

    // Filtros numéricos - Área
    if (minArea !== null) {
      query = query.gte('total_area', minArea)
    }

    if (maxArea !== null) {
      query = query.lte('total_area', maxArea)
    }

    // Filtros numéricos - Quartos
    if (minBedrooms !== null) {
      query = query.gte('bedrooms', minBedrooms)
    }

    if (maxBedrooms !== null) {
      query = query.lte('bedrooms', maxBedrooms)
    }

    // Filtros numéricos - Banheiros
    if (minBathrooms !== null) {
      query = query.gte('bathrooms', minBathrooms)
    }

    if (maxBathrooms !== null) {
      query = query.lte('bathrooms', maxBathrooms)
    }

    // Filtros numéricos - Vagas
    if (minParking !== null) {
      query = query.gte('parking_spaces', minParking)
    }

    if (maxParking !== null) {
      query = query.lte('parking_spaces', maxParking)
    }

    // Ordenação
    query = query.order(sortBy, { ascending: sortOrder === 'asc' })

    // Paginação
    query = query.range(from, to)

    // Executar query
    const { data: properties, error, count } = await query

    if (error) {
      console.error('Erro ao buscar propriedades:', error)
      return NextResponse.json(
        { error: 'Erro ao buscar propriedades' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      properties,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    })

  } catch (error) {
    console.error('Erro interno:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// POST /api/properties - Criar propriedade
export async function POST(request: NextRequest) {
  try {
    // Verificação de autenticação robusta
    const { user, error: authError } = await quickAuthCheck(request)
    
    if (authError || !user) {
      console.log('❌ [Properties API POST] Erro de autenticação:', authError)
      return NextResponse.json(
        { error: authError || 'Não autenticado' },
        { status: 401 }
      )
    }
    
    console.log('✅ [Properties API POST] Usuário autenticado:', user.id)
    const supabase = await createClient()

    // Usar organization_id já obtido na autenticação
    const organizationId = user.organization_id

    // Parse do body
    const body = await request.json()

    // Validações básicas
    if (!body.title || !body.city || !body.state || !body.type || !body.purpose) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: title, city, state, type, purpose' },
        { status: 400 }
      )
    }

    // Validar preços de acordo com purpose
    if (body.purpose === 'sale' && (!body.sale_price || body.sale_price <= 0)) {
      return NextResponse.json(
        { error: 'Propriedade para venda deve ter sale_price > 0' },
        { status: 400 }
      )
    }

    if (body.purpose === 'rent' && (!body.rent_price || body.rent_price <= 0)) {
      return NextResponse.json(
        { error: 'Propriedade para aluguel deve ter rent_price > 0' },
        { status: 400 }
      )
    }

    if (body.purpose === 'both' && (
      (!body.sale_price || body.sale_price <= 0) && 
      (!body.rent_price || body.rent_price <= 0)
    )) {
      return NextResponse.json(
        { error: 'Propriedade para venda/aluguel deve ter pelo menos um preço > 0' },
        { status: 400 }
      )
    }

    // Preparar dados para inserção
    const propertyData = {
      organization_id: organizationId,
      user_id: user.id,
      title: body.title,
      description: body.description || null,
      type: body.type,
      purpose: body.purpose,
      status: body.status || 'available',
      
      // Localização
      street: body.street || null,
      number: body.number || null,
      complement: body.complement || null,
      neighborhood: body.neighborhood || null,
      city: body.city,
      state: body.state,
      zip_code: body.zip_code || null,
      country: body.country || 'Brasil',
      latitude: body.latitude || null,
      longitude: body.longitude || null,
      
      // Características
      bedrooms: body.bedrooms || 0,
      bathrooms: body.bathrooms || 0,
      suites: body.suites || 0,
      parking_spaces: body.parking_spaces || 0,
      total_area: body.total_area || null,
      built_area: body.built_area || null,
      
      // Valores
      currency: body.currency || 'EUR',
      sale_price: body.sale_price || null,
      rent_price: body.rent_price || null,
      condo_fee: body.condo_fee || null,
      iptu: body.iptu || null,
      
      // Features
      features: body.features || [],
      
      // Metadata
      ai_description: body.ai_description || null,
      portal_integrations: body.portal_integrations || {}
    }

    // Inserir propriedade
    const { data: property, error: insertError } = await supabase
      .from('properties')
      .insert(propertyData)
      .select()
      .single()

    if (insertError) {
      console.error('Erro ao criar propriedade:', insertError)
      return NextResponse.json(
        { error: 'Erro ao criar propriedade' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { property },
      { status: 201 }
    )

  } catch (error) {
    console.error('Erro interno:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

