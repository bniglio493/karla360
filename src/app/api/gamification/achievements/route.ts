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

    // Get all active achievements
    const { data: achievements } = await supabase
      .from('gamification_achievements')
      .select('*')
      .eq('is_active', true)

    // Get user's earned achievements
    const { data: earnedAchievements } = await supabase
      .from('user_achievements')
      .select('achievement_id, earned_at')
      .eq('user_id', user.id)
      .eq('organization_id', userData.primary_organization_id)

    const earnedAchievementIds = new Set(earnedAchievements?.map(a => a.achievement_id) || [])

    // Format achievements with earned status and progress
    const formattedAchievements = await Promise.all(
      achievements?.map(async (achievement) => {
        let progress = 0
        
        if (earnedAchievementIds.has(achievement.id)) {
          progress = 100
        } else {
          // Calculate progress based on achievement category
          switch (achievement.category) {
            case 'sales':
              if (achievement.title.includes('Contato')) {
                const { count } = await supabase
                  .from('leads')
                  .select('*', { count: 'exact', head: true })
                  .eq('user_id', user.id)
                  .eq('organization_id', userData.primary_organization_id)
                  .not('first_contact_date', 'is', null)
                progress = Math.min(100, ((count || 0) / achievement.target_value) * 100)
              } else if (achievement.title.includes('Deal')) {
                const { count } = await supabase
                  .from('leads')
                  .select('*', { count: 'exact', head: true })
                  .eq('user_id', user.id)
                  .eq('organization_id', userData.primary_organization_id)
                  .eq('status', 'WON')
                progress = Math.min(100, ((count || 0) / achievement.target_value) * 100)
              }
              break
            case 'streak':
              const { data: stats } = await supabase
                .from('user_gamification_stats')
                .select('current_streak')
                .eq('user_id', user.id)
                .eq('organization_id', userData.primary_organization_id)
                .single()
              progress = Math.min(100, ((stats?.current_streak || 0) / achievement.target_value) * 100)
              break
            case 'social':
              const { count: contactsCount } = await supabase
                .from('contacts')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', user.id)
                .eq('organization_id', userData.primary_organization_id)
              progress = Math.min(100, ((contactsCount || 0) / achievement.target_value) * 100)
              break
            default:
              progress = 0
          }
        }

        return {
          id: achievement.id,
          title: achievement.title,
          description: achievement.description,
          icon: achievement.icon,
          earned: earnedAchievementIds.has(achievement.id),
          earnedAt: earnedAchievementIds.has(achievement.id) 
            ? earnedAchievements?.find(a => a.achievement_id === achievement.id)?.earned_at 
            : undefined,
          progress: Math.round(progress),
          category: achievement.category
        }
      }) || []
    )

    return NextResponse.json(formattedAchievements)

  } catch (error) {
    console.error('Error fetching achievements:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
