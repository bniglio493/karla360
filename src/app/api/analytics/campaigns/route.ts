/**
 * API: /api/analytics/campaigns
 * Analytics de campanhas de ADS
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Verificar autenticação
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Buscar organization_id do usuário
    const { data: userData } = await supabase
      .from('users')
      .select('organization_id')
      .eq('id', user.id)
      .single()

    if (!userData?.organization_id) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 })
    }

    const organizationId = userData.organization_id

    // Buscar campanhas
    const { data: campaigns, error: campaignsError } = await supabase
      .from('campaigns')
      .select('*')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false })

    if (campaignsError) throw campaignsError

    // Calcular métricas
    const analytics = (campaigns || []).map(campaign => {
      const ctr = campaign.impressions > 0 
        ? (campaign.clicks / campaign.impressions) * 100 
        : 0
      
      const qualification_rate = campaign.leads_count > 0
        ? (campaign.qualified_leads_count / campaign.leads_count) * 100
        : 0
      
      const cpl = campaign.leads_count > 0
        ? campaign.spend / campaign.leads_count
        : 0
      
      const cpl_qualified = campaign.qualified_leads_count > 0
        ? campaign.spend / campaign.qualified_leads_count
        : 0
      
      const estimated_revenue = campaign.qualified_leads_count * 5000
      const roi = campaign.spend > 0
        ? (estimated_revenue - campaign.spend) / campaign.spend
        : 0

      return {
        ...campaign,
        ctr: Math.round(ctr * 100) / 100,
        qualification_rate: Math.round(qualification_rate * 10) / 10,
        cost_per_lead: Math.round(cpl * 100) / 100,
        cost_per_qualified_lead: Math.round(cpl_qualified * 100) / 100,
        estimated_revenue,
        roi: Math.round(roi * 10) / 10
      }
    })

    return NextResponse.json({ campaigns: analytics })

  } catch (error: any) {
    console.error('Error fetching campaign analytics:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * POST: Atualizar métricas da campanha
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { campaign_id, metrics } = body

    if (!campaign_id || !metrics) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Atualizar métricas
    const { error: updateError } = await supabase
      .from('campaigns')
      .update({
        impressions: metrics.impressions,
        clicks: metrics.clicks,
        spend: metrics.spend,
        updated_at: new Date().toISOString()
      })
      .eq('id', campaign_id)

    if (updateError) throw updateError

    return NextResponse.json({ success: true })

  } catch (error: any) {
    console.error('Error updating campaign metrics:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

