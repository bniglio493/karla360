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

    // Get all badges with user's earned status
    const { data: badges } = await supabase
      .from('gamification_badges')
      .select(`
        *,
        user_badges!left(earned_at)
      `)
      .eq('is_active', true)

    // Get user's earned badges
    const { data: earnedBadges } = await supabase
      .from('user_badges')
      .select('badge_id, earned_at')
      .eq('user_id', user.id)
      .eq('organization_id', userData.primary_organization_id)

    const earnedBadgeIds = new Set(earnedBadges?.map(b => b.badge_id) || [])

    // Format badges with earned status
    const formattedBadges = badges?.map(badge => ({
      id: badge.id,
      name: badge.name,
      description: badge.description,
      icon: badge.icon,
      color: badge.color,
      earned: earnedBadgeIds.has(badge.id),
      earnedAt: earnedBadgeIds.has(badge.id) 
        ? earnedBadges?.find(b => b.badge_id === badge.id)?.earned_at 
        : undefined,
      progress: earnedBadgeIds.has(badge.id) ? 100 : 0,
      category: badge.category
    })) || []

    return NextResponse.json(formattedBadges)

  } catch (error) {
    console.error('Error fetching badges:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
