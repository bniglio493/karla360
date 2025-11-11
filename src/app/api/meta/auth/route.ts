import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const error = searchParams.get('error')

    // Handle OAuth error
    if (error) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/corretor/ads/integration?error=${error}`
      )
    }

    if (!code || state !== 'meta_ads_integration') {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/corretor/ads/integration?error=invalid_request`
      )
    }

    // Exchange code for access token
    const tokenResponse = await fetch('https://graph.facebook.com/v18.0/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: process.env.META_APP_ID!,
        client_secret: process.env.META_APP_SECRET!,
        redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/meta/auth/callback`,
        code,
      }),
    })

    const tokenData = await tokenResponse.json()

    if (!tokenData.access_token) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/corretor/ads/integration?error=token_error`
      )
    }

    // Get long-lived access token
    const longLivedResponse = await fetch(
      `https://graph.facebook.com/v18.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${process.env.META_APP_ID}&client_secret=${process.env.META_APP_SECRET}&fb_exchange_token=${tokenData.access_token}`
    )

    const longLivedData = await longLivedResponse.json()

    // Get user info and ad accounts
    const userResponse = await fetch(
      `https://graph.facebook.com/v18.0/me?fields=id,name,adaccounts&access_token=${longLivedData.access_token}`
    )

    const userData = await userResponse.json()

    // Get pages
    const pagesResponse = await fetch(
      `https://graph.facebook.com/v18.0/me/accounts?access_token=${longLivedData.access_token}`
    )

    const pagesData = await pagesResponse.json()

    // Save integration to database
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session?.user) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/auth/signin`
      )
    }

    // Get organization ID
    const { data: orgData } = await supabase
      .from('user_organizations')
      .select('organization_id')
      .eq('user_id', session.user.id)
      .single()

    if (!orgData) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/corretor/ads/integration?error=no_organization`
      )
    }

    // Save integration
    const { error: insertError } = await supabase
      .from('integrations')
      .insert({
        organization_id: orgData.organization_id,
        integration_type: 'meta_ads',
        meta_access_token: longLivedData.access_token,
        meta_ad_account_id: userData.adaccounts?.data?.[0]?.id || null,
        meta_page_id: pagesData.data?.[0]?.id || null,
        meta_app_id: process.env.META_APP_ID,
        is_active: true,
        expires_at: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(), // 60 days
        last_sync_at: new Date().toISOString()
      })

    if (insertError) {
      console.error('Error saving integration:', insertError)
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/corretor/ads/integration?error=save_error`
      )
    }

    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/corretor/ads/integration?success=true`
    )

  } catch (error) {
    console.error('Meta OAuth error:', error)
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/corretor/ads/integration?error=server_error`
    )
  }
}
