import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const { campaignId } = await request.json()

    if (!campaignId) {
      return NextResponse.json({ error: 'Campaign ID is required' }, { status: 400 })
    }

    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get campaign data
    const { data: campaign, error: campaignError } = await supabase
      .from('ad_campaigns')
      .select(`
        *,
        integrations (
          meta_access_token,
          meta_ad_account_id,
          meta_page_id
        )
      `)
      .eq('id', campaignId)
      .single()

    if (campaignError || !campaign) {
      return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })
    }

    if (!campaign.integrations?.meta_access_token) {
      return NextResponse.json({ error: 'Meta integration not configured' }, { status: 400 })
    }

    const accessToken = campaign.integrations.meta_access_token
    const adAccountId = campaign.integrations.meta_ad_account_id

    // Create Meta Campaign
    const campaignResponse = await fetch(
      `https://graph.facebook.com/v18.0/${adAccountId}/campaigns`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: campaign.name,
          objective: 'CONVERSIONS',
          status: 'ACTIVE',
          daily_budget: Math.round(campaign.budget_daily * 100), // Convert to cents
          special_ad_categories: ['HOUSING'],
          access_token: accessToken
        }),
      }
    )

    const campaignData = await campaignResponse.json()

    if (!campaignData.id) {
      throw new Error('Failed to create Meta campaign')
    }

    // Create Ad Set
    const adSetResponse = await fetch(
      `https://graph.facebook.com/v18.0/${adAccountId}/adsets`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: `${campaign.name} - Ad Set`,
          campaign_id: campaignData.id,
          daily_budget: Math.round(campaign.budget_daily * 100),
          optimization_goal: 'CONVERSIONS',
          billing_event: 'IMPRESSIONS',
          bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
          targeting: {
            age_min: campaign.target_audience.ageMin,
            age_max: campaign.target_audience.ageMax,
            geo_locations: {
              countries: ['BR'],
              cities: campaign.target_audience.locations.map((loc: string) => ({
                key: loc,
                name: loc
              }))
            },
            interests: campaign.target_audience.interests.map((interest: string) => ({
              name: interest
            }))
          },
          promoted_object: {
            page_id: campaign.integrations.meta_page_id
          },
          access_token: accessToken
        }),
      }
    )

    const adSetData = await adSetResponse.json()

    if (!adSetData.id) {
      throw new Error('Failed to create Meta ad set')
    }

    // Create Ad
    const adResponse = await fetch(
      `https://graph.facebook.com/v18.0/${adAccountId}/ads`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: `${campaign.name} - Ad`,
          adset_id: adSetData.id,
          creative: {
            name: `${campaign.name} - Creative`,
            object_story_spec: {
              page_id: campaign.integrations.meta_page_id,
              link_data: {
                message: campaign.ad_copy,
                link: `${process.env.NEXT_PUBLIC_APP_URL}/lp/${campaign.property_id}`,
                name: campaign.ad_headline,
                description: campaign.ad_description,
                call_to_action: {
                  type: 'LEARN_MORE',
                  value: {
                    link: `${process.env.NEXT_PUBLIC_APP_URL}/lp/${campaign.property_id}`
                  }
                }
              }
            }
          },
          status: 'ACTIVE',
          access_token: accessToken
        }),
      }
    )

    const adData = await adResponse.json()

    if (!adData.id) {
      throw new Error('Failed to create Meta ad')
    }

    // Update campaign with Meta IDs
    const { error: updateError } = await supabase
      .from('ad_campaigns')
      .update({
        meta_campaign_id: campaignData.id,
        meta_adset_id: adSetData.id,
        meta_ad_id: adData.id,
        status: 'active',
        started_at: new Date().toISOString()
      })
      .eq('id', campaignId)

    if (updateError) {
      console.error('Error updating campaign:', updateError)
    }

    return NextResponse.json({
      success: true,
      campaignId: campaignData.id,
      adSetId: adSetData.id,
      adId: adData.id
    })

  } catch (error) {
    console.error('Meta launch error:', error)
    return NextResponse.json(
      { error: 'Failed to launch campaign' },
      { status: 500 }
    )
  }
}
