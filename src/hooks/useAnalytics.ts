import { useState, useEffect } from 'react'
import type { AnalyticsData, CorretorAnalyticsData } from '@/types/analytics'
import { corretorAnalyticsFallback } from '@/lib/analytics/corretor-fallback'

export function useAnalytics(userType: 'admin' | 'corretor' = 'corretor') {
  const [data, setData] = useState<AnalyticsData | CorretorAnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      setError(null)
      const endpoint = userType === 'admin' ? '/api/analytics/admin' : '/api/analytics/corretor'
      console.info('[useAnalytics] Fetching analytics data', { endpoint, userType })
      const response = await fetch(endpoint, {
        credentials: 'include',
        headers: {
          Accept: 'application/json'
        },
        cache: 'no-store'
      })
      console.info('[useAnalytics] Response received', { status: response.status, statusText: response.statusText })
      
      if (!response.ok) {
        const errorBody = await response.text()
        console.error('[useAnalytics] Failed to fetch analytics data', {
          status: response.status,
          statusText: response.statusText,
          bodyPreview: errorBody.slice(0, 200)
        })
        throw new Error(`Request failed with status ${response.status}`)
      }
      
      const rawBody = await response.text()
      const contentType = response.headers.get('content-type')

      if (!contentType || !contentType.includes('application/json')) {
        console.error('[useAnalytics] Unexpected content-type when parsing analytics data', {
          contentType,
          bodyPreview: rawBody.slice(0, 200)
        })
        throw new Error(`Unexpected token '<', "<!DOCTYPE "... is not valid JSON`)
      }

      let analyticsData: AnalyticsData | CorretorAnalyticsData | null = null
      try {
        analyticsData = JSON.parse(rawBody)
      } catch (parseError) {
        console.error('[useAnalytics] JSON parse error for analytics data', {
          bodyPreview: rawBody.slice(0, 200),
          parseError
        })
        throw new Error(`Unexpected token '<', "<!DOCTYPE "... is not valid JSON`)
      }

      setData(analyticsData)
    } catch (err) {
      console.error('[useAnalytics] Error fetching analytics data', err)

      if (userType === 'corretor') {
        console.warn('[useAnalytics] Using fallback analytics data for corretor dashboard')
        setData(corretorAnalyticsFallback)
      }

      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const exportReport = async (format: 'pdf' | 'excel' | 'csv') => {
    try {
      const endpoint = userType === 'admin' ? '/api/analytics/admin/export' : '/api/analytics/corretor/export'
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format })
      })
      
      if (!response.ok) {
        throw new Error('Failed to export report')
      }
      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `analytics-report-${new Date().toISOString().split('T')[0]}.${format}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed')
      throw err
    }
  }

  useEffect(() => {
    fetchAnalytics()
  }, [userType])

  return {
    data,
    loading,
    error,
    refresh: fetchAnalytics,
    exportReport
  }
}
