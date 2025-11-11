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

    // Get leaderboard for the organization
    const { data: leaderboard } = await supabase
      .from('user_gamification_stats')
      .select(`
        user_id,
        total_xp,
        level,
        users!inner(name, email)
      `)
      .eq('organization_id', userData.primary_organization_id)
      .order('total_xp', { ascending: false })
      .limit(10)

    // Get additional stats for each user (deals, revenue)
    const leaderboardWithStats = await Promise.all(
      leaderboard?.map(async (entry, index) => {
        // Get deals count and revenue from leads table
        const { data: dealsData } = await supabase
          .from('leads')
          .select('status, property_value')
          .eq('user_id', entry.user_id)
          .eq('organization_id', userData.primary_organization_id)
          .eq('status', 'WON')

        const dealsCount = dealsData?.length || 0
        const revenue = dealsData?.reduce((sum, deal) => sum + (deal.property_value || 0), 0) || 0

        return {
          rank: index + 1,
          name: entry.users.name || entry.users.email?.split('@')[0] || 'Usuário',
          xp: entry.total_xp,
          level: entry.level,
          deals: dealsCount,
          revenue: revenue > 0 ? `R$ ${(revenue / 1000000).toFixed(1)}M` : 'R$ 0',
          avatar: (entry.users.name || entry.users.email?.split('@')[0] || 'U').substring(0, 2).toUpperCase(),
          user_id: entry.user_id
        }
      }) || []
    )

    return NextResponse.json(leaderboardWithStats)

  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
