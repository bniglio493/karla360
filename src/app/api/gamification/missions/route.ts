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

    // Get all active missions
    const { data: missions } = await supabase
      .from('gamification_missions')
      .select('*')
      .eq('is_active', true)

    // Get user's mission progress
    const { data: userMissions } = await supabase
      .from('user_missions')
      .select('mission_id, progress, status, started_at, completed_at')
      .eq('user_id', user.id)
      .eq('organization_id', userData.primary_organization_id)

    const userMissionMap = new Map(
      userMissions?.map(um => [um.mission_id, um]) || []
    )

    // Format missions with user progress
    const formattedMissions = missions?.map(mission => {
      const userMission = userMissionMap.get(mission.id)
      const progress = userMission?.progress || 0
      const status = userMission?.status || 'active'
      
      // Calculate deadline based on mission category
      let deadline = 'Sem prazo'
      if (mission.category === 'daily') {
        const today = new Date()
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)
        deadline = `${Math.ceil((tomorrow.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))} dias restantes`
      } else if (mission.category === 'weekly') {
        const today = new Date()
        const nextWeek = new Date(today)
        nextWeek.setDate(nextWeek.getDate() + 7)
        deadline = `${Math.ceil((nextWeek.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))} dias restantes`
      } else if (mission.category === 'monthly') {
        const today = new Date()
        const nextMonth = new Date(today)
        nextMonth.setMonth(nextMonth.getMonth() + 1)
        deadline = `${Math.ceil((nextMonth.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))} dias restantes`
      }

      return {
        id: mission.id,
        title: mission.title,
        description: mission.description,
        progress: Math.min(progress, mission.target_value),
        target: mission.target_value,
        reward: {
          type: mission.reward_type,
          amount: mission.reward_value,
          name: mission.reward_name
        },
        deadline: status === 'completed' ? 'Concluída' : deadline,
        status,
        category: mission.category
      }
    }) || []

    return NextResponse.json(formattedMissions)

  } catch (error) {
    console.error('Error fetching missions:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
