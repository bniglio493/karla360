import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

// Função para normalizar dados do banco para formato esperado pelo frontend
function normalizeProperty(property: any) {
  // Extrair dados do address JSONB se existir
  const address = property.address || {}
  
  // Converter ENUMs UPPERCASE para lowercase
  const normalizedType = property.type ? property.type.toLowerCase() : 'apartment'
  const normalizedStatus = property.status ? property.status.toLowerCase() : 'available'
  
  // Determinar purpose baseado no price_type
  let purpose = 'both'
  if (property.price_type === 'SALE') {
    purpose = 'sale'
  } else if (property.price_type === 'RENT') {
    purpose = 'rent'
  }
  
  // Mapear price para sale_price ou rent_price baseado no price_type
  const sale_price = property.price_type === 'SALE' || property.price_type === 'BOTH' ? property.price : null
  const rent_price = property.price_type === 'RENT' || property.price_type === 'BOTH' ? property.price : null
  
  return {
    id: property.id,
    organization_id: property.organization_id,
    user_id: property.created_by, // Usar created_by como user_id
    
    // Informações básicas
    title: property.title || '',
    description: property.description || null,
    type: normalizedType,
    purpose: purpose,
    status: normalizedStatus,
    
    // Localização (extrair de address JSONB ou usar campos diretos)
    street: property.street || address.street || null,
    street_number: property.street_number || address.street_number || address.number || null,
    complement: property.complement || address.complement || null,
    neighborhood: property.neighborhood || address.neighborhood || null,
    city: address.city || property.city || '',
    state: address.state || property.state || '',
    zip_code: property.zip_code || address.zip_code || null,
    country: address.country || 'Brasil',
    latitude: property.latitude || address.latitude || null,
    longitude: property.longitude || address.longitude || null,
    
    // Características
    bedrooms: property.bedrooms || 0,
    bathrooms: property.bathrooms || 0,
    suites: property.suites || 0,
    parking_spaces: property.parking_spaces || 0,
    total_area: property.area || property.total_area || null,
    built_area: property.built_area || null,
    land_area: property.land_area || null,
    
    // Valores
    currency: 'BRL', // Default para BRL
    sale_price: sale_price,
    rent_price: rent_price,
    condo_fee: property.condominium_fee || null,
    iptu: property.iptu || null,
    
    // Features (converter array para array se necessário)
    features: Array.isArray(property.features) ? property.features : [],
    
    // Metadata
    views_count: property.views_count || 0,
    favorites_count: property.favorites_count || 0,
    ai_description: property.ai_description || null,
    portal_integrations: property.portal_integrations || {},
    
    // Timestamps
    created_at: property.created_at,
    updated_at: property.updated_at,
    
    // Campos adicionais que podem existir
    ...(property.floor !== undefined && { floor: property.floor }),
    ...(property.total_floors !== undefined && { total_floors: property.total_floors }),
    ...(property.year_built !== undefined && { year_built: property.year_built }),
    ...(property.virtual_tour_url !== undefined && { virtual_tour_url: property.virtual_tour_url }),
    ...(property.property_code !== undefined && { property_code: property.property_code }),
    ...(property.building_name !== undefined && { building_name: property.building_name }),
    ...(property.unit_number !== undefined && { unit_number: property.unit_number }),
    ...(property.contact_phone !== undefined && { contact_phone: property.contact_phone }),
    ...(property.contact_email !== undefined && { contact_email: property.contact_email }),
    ...(property.building_manager_name !== undefined && { building_manager_name: property.building_manager_name }),
    ...(property.building_manager_phone !== undefined && { building_manager_phone: property.building_manager_phone }),
    ...(property.registration_number !== undefined && { registration_number: property.registration_number }),
    ...(property.available_from !== undefined && { available_from: property.available_from }),
    ...(property.internal_notes !== undefined && { internal_notes: property.internal_notes }),
    ...(property.public_notes !== undefined && { public_notes: property.public_notes }),
    ...(property.furnished !== undefined && { furnished: property.furnished }),
    ...(property.accepts_pets !== undefined && { accepts_pets: property.accepts_pets }),
    ...(property.has_elevator !== undefined && { has_elevator: property.has_elevator }),
    ...(property.has_pool !== undefined && { has_pool: property.has_pool }),
    ...(property.has_gym !== undefined && { has_gym: property.has_gym }),
    ...(property.has_party_room !== undefined && { has_party_room: property.has_party_room }),
    ...(property.has_playground !== undefined && { has_playground: property.has_playground }),
    ...(property.has_barbecue !== undefined && { has_barbecue: property.has_barbecue }),
    ...(property.has_security_24h !== undefined && { has_security_24h: property.has_security_24h }),
    ...(property.has_concierge !== undefined && { has_concierge: property.has_concierge }),
          ...(property.has_garden !== undefined && { has_garden: property.has_garden }),
          ...(property.has_terrace !== undefined && { has_terrace: property.has_terrace })
        }
      }

// GET /api/properties - Listar propriedades com banco real
export async function GET(request: NextRequest) {
  try {
    // Usar createRouteHandlerClient que funciona corretamente com cookies
    const supabase = createRouteHandlerClient({ cookies })
    
    // Verificar autenticação usando o mesmo padrão das APIs que funcionam
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    console.log('🔍 [Properties API GET] Auth check:', {
      hasUser: !!user,
      userId: user?.id,
      authError: authError?.message
    })
    
    if (authError || !user) {
      console.error('❌ [Properties API GET] Usuário não autenticado')
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    // Buscar organização do usuário (primeiro em memberships, depois em users)
    let organizationId: string | null = null
    
    // Tentar primeiro em memberships (padrão do sistema)
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    if (membership) {
      organizationId = membership.organization_id
    } else {
      // Fallback: tentar em users.organization_id
      const { data: userData } = await supabase
        .from('users')
        .select('organization_id')
        .eq('id', user.id)
        .maybeSingle()

      if (userData?.organization_id) {
        organizationId = userData.organization_id
      }
    }

    if (!organizationId) {
      console.error('❌ [Properties API GET] Usuário sem organização:', user.id)
      return NextResponse.json(
        { error: 'Usuário não possui organização ativa. Verifique sua conta.' },
        { status: 403 }
      )
    }
    console.log('✅ [Properties API] Usuário autenticado:', user.id, 'Org:', organizationId)
    
    // Usar createServiceClient para queries que precisam de acesso completo
    const supabaseService = createServiceClient()
    const { searchParams } = new URL(request.url)
    
    // Pegar filtros da query
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = (page - 1) * limit
    
    // Construir query baseada na estrutura REAL do banco
    // Ordenação será aplicada depois, baseada nos filtros
    // Filtrar apenas propriedades da organização do usuário
    let query = supabaseService
      .from('properties')
      .select('*', { count: 'exact' })
      .eq('is_active', true) // Apenas propriedades ativas
      .eq('organization_id', organizationId) // Apenas propriedades da organização
      .range(offset, offset + limit - 1)
    
    // Aplicar filtros (ajustados para estrutura real - converter para UPPERCASE)
    if (searchParams.get('status')) {
      const status = searchParams.get('status')!.toUpperCase()
      query = query.eq('status', status)
    }
    if (searchParams.get('type')) {
      const type = searchParams.get('type')!.toUpperCase()
      query = query.eq('type', type)
    }
    
    // Busca por texto (title, description, address)
    if (searchParams.get('search')) {
      const search = searchParams.get('search')!
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
    }
    
    // Filtros de preço (usar price que é o campo principal)
    const minPrice = searchParams.get('minPrice')
    const maxPrice = searchParams.get('maxPrice')
    if (minPrice) {
      query = query.gte('price', parseFloat(minPrice))
    }
    if (maxPrice) {
      query = query.lte('price', parseFloat(maxPrice))
    }
    
    // Ordenação (aplicar por último)
    const sortBy = searchParams.get('sortBy') || 'created_at'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    
    // Mapear campos de ordenação
    let orderField = 'created_at'
    if (sortBy === 'price') orderField = 'price'
    else if (sortBy === 'area') orderField = 'area'
    else if (sortBy === 'bedrooms') orderField = 'bedrooms'
    else if (sortBy === 'views') orderField = 'views_count'
    
    query = query.order(orderField, {
      ascending: sortOrder === 'asc'
    })
    
    const { data, error, count } = await query
    
    if (error) {
      console.error('❌ [Properties API] Erro Supabase:', error)
      throw error
    }
    
    // Normalizar dados para formato esperado pelo frontend
    const normalizedProperties = (data || []).map(normalizeProperty)
    
    const totalPages = Math.ceil((count || 0) / limit)
    
    return NextResponse.json({
      properties: normalizedProperties,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages
      },
      message: 'API conectada com banco Supabase'
    })
    
  } catch (error) {
    console.error('❌ [Properties API] Erro detalhado:', error)
    console.error('❌ [Properties API] Stack:', error instanceof Error ? error.stack : 'No stack')
    return NextResponse.json(
      { 
        error: 'Erro ao buscar propriedades do banco',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  }
}

// POST /api/properties - Criar propriedade com banco real
export async function POST(request: NextRequest) {
  try {
    console.log('✅ [Properties API POST] Criando propriedade no banco')
    
    // Usar createRouteHandlerClient que funciona corretamente com cookies
    const supabase = createRouteHandlerClient({ cookies })
    
    // Verificar autenticação usando o mesmo padrão das APIs que funcionam
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    console.log('🔍 [Properties API POST] Auth check:', {
      hasUser: !!user,
      userId: user?.id,
      authError: authError?.message
    })
    
    if (authError || !user) {
      console.error('❌ [Properties API POST] Usuário não autenticado')
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    // Buscar organização do usuário (primeiro em memberships, depois em users)
    let organizationId: string | null = null
    
    // Tentar primeiro em memberships (padrão do sistema)
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    if (membership) {
      organizationId = membership.organization_id
    } else {
      // Fallback: tentar em users.organization_id
      const { data: userData } = await supabase
        .from('users')
        .select('organization_id')
        .eq('id', user.id)
        .maybeSingle()

      if (userData?.organization_id) {
        organizationId = userData.organization_id
      }
    }

    if (!organizationId) {
      console.error('❌ [Properties API POST] Usuário sem organização:', user.id)
      return NextResponse.json(
        { error: 'Usuário não possui organização ativa. Verifique sua conta.' },
        { status: 403 }
      )
    }

    console.log('✅ [Properties API POST] Usuário autenticado:', user.id, 'Org:', organizationId)
    
    // Usar createServiceClient para queries que precisam de acesso completo
    const supabaseService = createServiceClient()
    const body = await request.json()
    
    const userId = user.id
    const orgId = organizationId
    
    // Usar a organização do usuário autenticado (já validada)
    const org = { id: orgId }
    
    console.log('📝 [Properties API POST] Usando organização:', org.id)
    
    // Determinar price_type baseado no purpose
    let price_type: 'SALE' | 'RENT' | 'BOTH' = 'BOTH'
    if (body.purpose === 'sale') {
      price_type = 'SALE'
    } else if (body.purpose === 'rent') {
      price_type = 'RENT'
    }
    
    // Determinar price (usar sale_price ou rent_price conforme purpose)
    let price = 0
    if (body.purpose === 'sale' && body.sale_price) {
      price = body.sale_price
    } else if (body.purpose === 'rent' && body.rent_price) {
      price = body.rent_price
    } else if (body.purpose === 'both') {
      price = body.sale_price || body.rent_price || 0
    }
    
    // Preparar dados para inserção baseado na estrutura REAL do banco
    // Usar apenas campos que existem no schema atual
    const propertyData: any = {
      organization_id: org.id,
      title: body.title || '',
      description: body.description || null,
      type: (body.type || 'apartment').toUpperCase(), // ENUM em UPPERCASE
      status: (body.status || 'available').toUpperCase(), // ENUM em UPPERCASE
      price: price,
      price_type: price_type,
      area: body.total_area || body.area || null,
      bedrooms: body.bedrooms || 0,
      bathrooms: body.bathrooms || 0,
      parking_spaces: body.parking_spaces || 0,
      // Address como JSONB
      address: {
        city: body.city || '',
        state: body.state || '',
        neighborhood: body.neighborhood || '',
        zip_code: body.zip_code || '',
        street: body.street || '',
        street_number: body.street_number || body.number || '',
        complement: body.complement || '',
        ...(body.latitude && { latitude: body.latitude }),
        ...(body.longitude && { longitude: body.longitude })
      },
      images: body.images || [],
      features: Array.isArray(body.features) ? body.features : [],
      is_active: true,
      created_by: userId,
      updated_by: userId
      // Nota: Campos de compartilhamento (is_shared, sharing_enabled, original_agent_id, original_organization_id)
      // não existem no schema atual da tabela properties. Serão implementados em migration futura.
    } as any
    
    // Adicionar campos opcionais que podem existir no banco
    if (body.neighborhood !== undefined) propertyData.neighborhood = body.neighborhood
    if (body.zip_code !== undefined) propertyData.zip_code = body.zip_code
    if (body.street !== undefined) propertyData.street = body.street
    if (body.street_number !== undefined) propertyData.street_number = body.street_number
    if (body.complement !== undefined) propertyData.complement = body.complement
    if (body.latitude !== undefined) propertyData.latitude = body.latitude
    if (body.longitude !== undefined) propertyData.longitude = body.longitude
    if (body.condominium_fee !== undefined) propertyData.condominium_fee = body.condominium_fee
    if (body.iptu !== undefined) propertyData.iptu = body.iptu
    if (body.virtual_tour_url !== undefined) propertyData.virtual_tour_url = body.virtual_tour_url
    if (body.suites !== undefined) propertyData.suites = body.suites
    if (body.built_area !== undefined) propertyData.built_area = body.built_area
    if (body.land_area !== undefined) propertyData.land_area = body.land_area
    if (body.floor !== undefined) propertyData.floor = body.floor
    if (body.total_floors !== undefined) propertyData.total_floors = body.total_floors
    if (body.year_built !== undefined) propertyData.year_built = body.year_built
    
    console.log('📝 [Properties API POST] Tentando inserir propriedade')
    console.log('📝 [Properties API POST] Organization ID:', org.id)
    console.log('📝 [Properties API POST] User ID:', userId)
    console.log('📝 [Properties API POST] Dados principais:', {
      title: propertyData.title,
      type: propertyData.type,
      status: propertyData.status,
      price: propertyData.price,
      price_type: propertyData.price_type,
      organization_id: propertyData.organization_id
    })
    
    const { data, error } = await supabaseService
      .from('properties')
      .insert(propertyData)
      .select()
      .single()
    
    console.log('📝 [Properties API POST] Resultado da inserção:', {
      hasData: !!data,
      hasError: !!error,
      errorMessage: error?.message,
      dataId: data?.id
    })
    
    if (error) {
      console.error('❌ [Properties API POST] Erro Supabase:', error)
      console.error('❌ [Properties API POST] Código:', error.code)
      console.error('❌ [Properties API POST] Mensagem:', error.message)
      console.error('❌ [Properties API POST] Detalhes:', error.details)
      console.error('❌ [Properties API POST] Hint:', error.hint)
      console.error('❌ [Properties API POST] Dados tentados:', JSON.stringify(propertyData, null, 2))
      return NextResponse.json(
        { 
          error: 'Erro ao criar propriedade',
          details: error.message,
          code: error.code,
          hint: error.hint
        },
        { status: 500 }
      )
    }
    
    console.log('✅ [Properties API POST] Propriedade criada com sucesso:', data)
    
    if (!data) {
      console.error('❌ [Properties API POST] Nenhum dado retornado do Supabase')
      return NextResponse.json(
        { error: 'Propriedade não foi criada (nenhum dado retornado)' },
        { status: 500 }
      )
    }
    
    console.log('✅ [Properties API POST] Propriedade criada com sucesso:', data.id)
    console.log('✅ [Properties API POST] Dados retornados:', JSON.stringify(data, null, 2))
    
    // Normalizar dados antes de retornar
    const normalizedProperty = normalizeProperty(data)
    
    return NextResponse.json(
      { 
        property: normalizedProperty,
        message: 'Propriedade criada com sucesso'
      },
      { status: 201 }
    )
    
  } catch (error) {
    console.error('❌ [Properties API POST] Erro:', error)
    return NextResponse.json(
      { 
        error: 'Erro ao criar propriedade no banco',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  }
}