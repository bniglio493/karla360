import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

// Função para normalizar dados do banco (mesma da route.ts principal)
function normalizeProperty(property: any) {
  const address = property.address || {}
  
  const normalizedType = property.type ? property.type.toLowerCase() : 'apartment'
  const normalizedStatus = property.status ? property.status.toLowerCase() : 'available'
  
  let purpose = 'both'
  if (property.price_type === 'SALE') {
    purpose = 'sale'
  } else if (property.price_type === 'RENT') {
    purpose = 'rent'
  }
  
  const sale_price = property.price_type === 'SALE' || property.price_type === 'BOTH' ? property.price : null
  const rent_price = property.price_type === 'RENT' || property.price_type === 'BOTH' ? property.price : null
  
  return {
    id: property.id,
    organization_id: property.organization_id,
    user_id: property.created_by,
    
    title: property.title || '',
    description: property.description || null,
    type: normalizedType,
    purpose: purpose,
    status: normalizedStatus,
    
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
    
    bedrooms: property.bedrooms || 0,
    bathrooms: property.bathrooms || 0,
    suites: property.suites || 0,
    parking_spaces: property.parking_spaces || 0,
    total_area: property.area || property.total_area || null,
    built_area: property.built_area || null,
    land_area: property.land_area || null,
    
    currency: 'BRL',
    sale_price: sale_price,
    rent_price: rent_price,
    condo_fee: property.condominium_fee || null,
    iptu: property.iptu || null,
    
    features: Array.isArray(property.features) ? property.features : [],
    
    views_count: property.views_count || 0,
    favorites_count: property.favorites_count || 0,
    ai_description: property.ai_description || null,
    portal_integrations: property.portal_integrations || {},
    
    created_at: property.created_at,
    updated_at: property.updated_at,
    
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
    ...(property.has_terrace !== undefined && { has_terrace: property.has_terrace }),
  }
}

// Função para converter dados do frontend para formato do banco
function denormalizeProperty(body: any) {
  let price_type: 'SALE' | 'RENT' | 'BOTH' = 'BOTH'
  if (body.purpose === 'sale') {
    price_type = 'SALE'
  } else if (body.purpose === 'rent') {
    price_type = 'RENT'
  }
  
  let price = 0
  if (body.purpose === 'sale' && body.sale_price) {
    price = body.sale_price
  } else if (body.purpose === 'rent' && body.rent_price) {
    price = body.rent_price
  } else if (body.purpose === 'both') {
    price = body.sale_price || body.rent_price || 0
  }
  
  const propertyData: any = {
    title: body.title,
    description: body.description,
    type: (body.type || 'apartment').toUpperCase(),
    status: (body.status || 'available').toUpperCase(),
    price: price,
    price_type: price_type,
    area: body.total_area || body.area || null,
    bedrooms: body.bedrooms,
    bathrooms: body.bathrooms,
    parking_spaces: body.parking_spaces,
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
    updated_at: new Date().toISOString(),
    updated_by: body.user_id || '00000000-0000-0000-0000-000000000001'
  }
  
  // Adicionar campos opcionais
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
  
  return propertyData
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    // Buscar organização do usuário
    let organizationId: string | null = null
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    if (membership) {
      organizationId = membership.organization_id
    } else {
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
      return NextResponse.json(
        { error: 'Usuário não possui organização ativa. Verifique sua conta.' },
        { status: 403 }
      )
    }

    const supabaseService = createServiceClient()
    const { data, error } = await supabaseService
      .from('properties')
      .select('*')
      .eq('id', params.id)
      .single()

    if (error || !data) {
      return NextResponse.json(
        { error: 'Propriedade não encontrada' },
        { status: 404 }
      )
    }

    if (data.organization_id !== organizationId) {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      )
    }

    const normalized = normalizeProperty(data)
    return NextResponse.json(normalized)
  } catch (error) {
    console.error('Erro:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar propriedade' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    // Buscar organização do usuário
    let organizationId: string | null = null
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    if (membership) {
      organizationId = membership.organization_id
    } else {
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
      return NextResponse.json(
        { error: 'Usuário não possui organização ativa. Verifique sua conta.' },
        { status: 403 }
      )
    }

    const supabaseService = createServiceClient()
    
    // Verificar se a propriedade existe e pertence à organização
    const { data: existingProperty, error: fetchError } = await supabaseService
      .from('properties')
      .select('organization_id')
      .eq('id', params.id)
      .single()

    if (fetchError || !existingProperty) {
      return NextResponse.json(
        { error: 'Propriedade não encontrada' },
        { status: 404 }
      )
    }

    // Verificar se a propriedade pertence à organização do usuário
    if (existingProperty.organization_id !== organizationId) {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      )
    }

    const body = await request.json()
    
    // Converter dados do frontend para formato do banco
    const propertyData = denormalizeProperty(body)
    propertyData.updated_by = user.id
    
    const { data, error } = await supabaseService
      .from('properties')
      .update(propertyData)
      .eq('id', params.id)
      .select()
      .single()

    if (error) throw error

    // Normalizar dados antes de retornar
    const normalized = normalizeProperty(data)
    return NextResponse.json(normalized)
  } catch (error) {
    console.error('Erro:', error)
    return NextResponse.json(
      { error: 'Erro ao atualizar propriedade' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    // Buscar organização do usuário
    let organizationId: string | null = null
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    if (membership) {
      organizationId = membership.organization_id
    } else {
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
      return NextResponse.json(
        { error: 'Usuário não possui organização ativa. Verifique sua conta.' },
        { status: 403 }
      )
    }

    const supabaseService = createServiceClient()
    
    // Verificar se a propriedade existe e pertence à organização
    const { data: existingProperty, error: fetchError } = await supabaseService
      .from('properties')
      .select('organization_id')
      .eq('id', params.id)
      .single()

    if (fetchError || !existingProperty) {
      return NextResponse.json(
        { error: 'Propriedade não encontrada' },
        { status: 404 }
      )
    }

    // Verificar se a propriedade pertence à organização do usuário
    if (existingProperty.organization_id !== organizationId) {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      )
    }
    
    const { error } = await supabaseService
      .from('properties')
      .delete()
      .eq('id', params.id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erro:', error)
    return NextResponse.json(
      { error: 'Erro ao excluir propriedade' },
      { status: 500 }
    )
  }
}
