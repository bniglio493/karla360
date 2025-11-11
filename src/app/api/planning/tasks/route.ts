import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const sprintId = searchParams.get('sprint_id')
    const type = searchParams.get('type') // 'sprint' or 'daily'

    if (type === 'daily') {
      // Get daily tasks
      const { data, error } = await supabase
        .from('daily_tasks')
        .select('*')
        .eq('user_id', user.id)
        .gte('due_date', new Date().toISOString().split('T')[0])
        .order('due_date', { ascending: true })
        .order('priority', { ascending: false })

      if (error) {
        console.error('Error fetching daily tasks:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json(data)
    } else {
      // Get sprint tasks
      let query = supabase
        .from('sprint_tasks')
        .select('*')
        .eq('user_id', user.id)
        .order('sort_order', { ascending: true })

      if (sprintId) {
        query = query.eq('sprint_id', sprintId)
      }

      const { data, error } = await query

      if (error) {
        console.error('Error fetching sprint tasks:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json(data)
    }
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user's organization
    const { data: userData } = await supabase
      .from('users')
      .select('primary_organization_id')
      .eq('id', user.id)
      .single()

    if (!userData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const body = await request.json()
    const { type, ...taskData } = body

    let data, error

    if (type === 'daily') {
      const result = await supabase
        .from('daily_tasks')
        .insert({
          user_id: user.id,
          organization_id: userData.primary_organization_id,
          ...taskData
        })
        .select()
        .single()
      
      data = result.data
      error = result.error
    } else {
      const result = await supabase
        .from('sprint_tasks')
        .insert({
          user_id: user.id,
          organization_id: userData.primary_organization_id,
          ...taskData
        })
        .select()
        .single()
      
      data = result.data
      error = result.error
    }

    if (error) {
      console.error('Error creating task:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

