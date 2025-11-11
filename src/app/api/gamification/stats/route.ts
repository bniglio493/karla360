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

    // Get user's organization
    const { data: userData } = await supabase
      .from('users')
      .select('primary_organization_id')
      .eq('id', user.id)
      .single()

    if (!userData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get or create user stats
    let { data: stats } = await supabase
      .from('user_gamification_stats')
      .select('*')
      .eq('user_id', user.id)
      .eq('organization_id', userData.primary_organization_id)
      .single()

    if (!stats) {
      // Create initial stats
      const { data: newStats } = await supabase
        .from('user_gamification_stats')
        .insert({
          user_id: user.id,
          organization_id: userData.primary_organization_id,
          level: 1,
          xp: 0,
          total_xp: 0,
          current_streak: 0,
          longest_streak: 0,
          badges_count: 0,
          achievements_count: 0
        })
        .select()
        .single()
      
      stats = newStats
    }

    // Calculate XP to next level (simplified formula: level * 1000)
    const xpToNext = (stats.level + 1) * 1000 - stats.xp

    // Get user's rank in organization
    const { data: rankData } = await supabase
      .from('user_gamification_stats')
      .select('user_id')
      .eq('organization_id', userData.primary_organization_id)
      .order('total_xp', { ascending: false })

    const rank = rankData?.findIndex(r => r.user_id === user.id) + 1 || 1

    return NextResponse.json({
      level: stats.level,
      xp: stats.xp,
      xpToNext: Math.max(0, xpToNext),
      totalXp: stats.total_xp,
      rank,
      streak: stats.current_streak,
      badges: stats.badges_count,
      achievements: stats.achievements_count,
      organization_id: stats.organization_id,
      user_id: stats.user_id
    })

  } catch (error) {
    console.error('Error fetching user stats:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
