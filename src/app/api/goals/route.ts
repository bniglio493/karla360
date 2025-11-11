import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'

export async function GET(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies })

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    let organizationId = membership?.organization_id ?? null

    if (!organizationId) {
      const { data: userRecord } = await supabase
        .from('users')
        .select('primary_organization_id')
        .eq('id', user.id)
        .maybeSingle()

      organizationId = userRecord?.primary_organization_id ?? null
    }

    if (!organizationId) {
      return NextResponse.json({ error: 'Usuário sem organização vinculada' }, { status: 404 })
    }

    const { data: goals, error } = await supabase
      .from('user_goals')
      .select('*')
      .eq('user_id', user.id)
      .eq('organization_id', organizationId)
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching goals:', error)
      return NextResponse.json({ error: 'Failed to fetch goals' }, { status: 500 })
    }

    return NextResponse.json({ goals })

  } catch (error) {
    console.error('Error in goals GET:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies })

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      title,
      description,
      startDate,
      endDate,
      targetSales,
      targetLeads,
      targetRevenue
    } = body

    // Validate required fields
    if (!title || !startDate || !endDate) {
      return NextResponse.json({ error: 'Title, start date and end date are required' }, { status: 400 })
    }

    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    let organizationId = membership?.organization_id ?? null

    if (!organizationId) {
      const { data: userRecord } = await supabase
        .from('users')
        .select('primary_organization_id')
        .eq('id', user.id)
        .maybeSingle()

      organizationId = userRecord?.primary_organization_id ?? null
    }

    if (!organizationId) {
      return NextResponse.json({ error: 'Usuário sem organização vinculada' }, { status: 404 })
    }

    // Create goals for each metric if provided
    const goalsToCreate = []

    if (targetSales) {
      goalsToCreate.push({
        user_id: user.id,
        organization_id: organizationId,
        title: `${title} - Vendas`,
        description: description || '',
        target_value: parseFloat(targetSales),
        current_value: 0,
        unit: 'percentage',
        period_type: 'QUARTERLY',
        start_date: startDate,
        end_date: endDate,
        is_active: true
      })
    }

    if (targetLeads) {
      goalsToCreate.push({
        user_id: user.id,
        organization_id: organizationId,
        title: `${title} - Leads`,
        description: description || '',
        target_value: parseFloat(targetLeads),
        current_value: 0,
        unit: 'number',
        period_type: 'QUARTERLY',
        start_date: startDate,
        end_date: endDate,
        is_active: true
      })
    }

    if (targetRevenue) {
      goalsToCreate.push({
        user_id: user.id,
        organization_id: organizationId,
        title: `${title} - Receita`,
        description: description || '',
        target_value: parseFloat(targetRevenue),
        current_value: 0,
        unit: 'currency',
        period_type: 'QUARTERLY',
        start_date: startDate,
        end_date: endDate,
        is_active: true
      })
    }

    // If no specific metrics, create a general goal
    if (goalsToCreate.length === 0) {
      goalsToCreate.push({
        user_id: user.id,
        organization_id: organizationId,
        title: title,
        description: description || '',
        target_value: 100,
        current_value: 0,
        unit: 'percentage',
        period_type: 'QUARTERLY',
        start_date: startDate,
        end_date: endDate,
        is_active: true
      })
    }

    // Insert goals
    const { data: goals, error } = await supabase
      .from('user_goals')
      .insert(goalsToCreate)
      .select()

    if (error) {
      console.error('Error creating goals:', error)
      return NextResponse.json({ error: 'Failed to create goals' }, { status: 500 })
    }

    return NextResponse.json({ 
      goals,
      message: 'Goals created successfully' 
    }, { status: 201 })

  } catch (error) {
    console.error('Error in goals POST:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
