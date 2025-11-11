import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get search params
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const stage = searchParams.get('stage') || ''
    const source = searchParams.get('source') || ''

    // Build query
    let query = supabase
      .from('leads')
      .select(`
        *,
        contacts:contact_id (
          id,
          name,
          email,
          phone,
          avatar_url
        ),
        properties:property_id (
          id,
          title,
          address,
          price,
          images
        )
      `)
      .order('created_at', { ascending: false })

    // Apply filters
    if (search) {
      query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`)
    }
    if (stage) {
      query = query.eq('stage', stage)
    }
    if (source) {
      query = query.eq('source', source)
    }

    // Apply pagination
    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)

    const { data: leads, error, count } = await query

    if (error) {
      console.error('Error fetching leads:', error)
      return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 })
    }

    return NextResponse.json({
      leads,
      pagination: {
        page,
        limit,
        total: count || 0,
        pages: Math.ceil((count || 0) / limit)
      }
    })
  } catch (error) {
    console.error('Error in GET /api/leads:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      name,
      email,
      phone,
      property_id,
      source,
      stage = 'new',
      notes,
      budget_min,
      budget_max,
      bedrooms,
      bathrooms,
      property_type,
      location_preference
    } = body

    // Validate required fields
    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required' }, { status: 400 })
    }

    // Create or get contact
    const { data: contact, error: contactError } = await supabase
      .from('contacts')
      .upsert({
        name,
        email,
        phone,
        organization_id: user.user_metadata?.organization_id
      }, {
        onConflict: 'email'
      })
      .select()
      .single()

    if (contactError) {
      console.error('Error creating/updating contact:', contactError)
      return NextResponse.json({ error: 'Failed to create contact' }, { status: 500 })
    }

    // Create lead
    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .insert({
        contact_id: contact.id,
        property_id,
        source,
        stage,
        notes,
        budget_min,
        budget_max,
        bedrooms,
        bathrooms,
        property_type,
        location_preference,
        organization_id: user.user_metadata?.organization_id,
        assigned_to: user.id
      })
      .select(`
        *,
        contacts:contact_id (
          id,
          name,
          email,
          phone,
          avatar_url
        ),
        properties:property_id (
          id,
          title,
          address,
          price,
          images
        )
      `)
      .single()

    if (leadError) {
      console.error('Error creating lead:', leadError)
      return NextResponse.json({ error: 'Failed to create lead' }, { status: 500 })
    }

    return NextResponse.json({ lead }, { status: 201 })
  } catch (error) {
    console.error('Error in POST /api/leads:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

