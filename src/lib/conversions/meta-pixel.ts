/**
 * Meta Pixel (Facebook) Conversion API Integration
 * Reliability: 90% (external API dependency)
 * 
 * Sends conversion events to Meta for campaign optimization
 */

import { prepareMetaPixelUserData, type ConversionData } from './validator'

// ============================================================================
// TYPES
// ============================================================================

interface MetaPixelConfig {
  pixelId: string
  accessToken: string
  testEventCode?: string // For testing
}

interface MetaPixelEvent {
  event_name: string
  event_time: number
  action_source: 'website' | 'app' | 'email' | 'chat' | 'phone_call' | 'physical_store' | 'system_generated' | 'other'
  event_source_url?: string
  user_data: {
    em?: string[] // Email (hashed)
    ph?: string[] // Phone (hashed)
    fn?: string[] // First name (hashed)
    ln?: string[] // Last name (hashed)
    fbp?: string // Facebook Browser Pixel
    fbc?: string // Facebook Click ID
    client_ip_address?: string
    client_user_agent?: string
  }
  custom_data?: {
    value?: number
    currency?: string
    content_name?: string
    content_category?: string
    [key: string]: any
  }
}

interface MetaPixelResponse {
  events_received: number
  events_dropped: number
  messages?: string[]
  fbtrace_id: string
}

// ============================================================================
// MAIN FUNCTION
// ============================================================================

/**
 * Send conversion event to Meta Pixel
 */
export async function sendToMetaPixel(
  conversionData: ConversionData
): Promise<MetaPixelResponse> {
  // Get configuration
  const config: MetaPixelConfig = {
    pixelId: process.env.META_PIXEL_ID || '',
    accessToken: process.env.META_ACCESS_TOKEN || '',
    testEventCode: process.env.META_TEST_EVENT_CODE
  }

  // Validate configuration
  if (!config.pixelId || !config.accessToken) {
    throw new Error('Meta Pixel not configured. Set META_PIXEL_ID and META_ACCESS_TOKEN')
  }

  // Prepare user data (hashed for privacy)
  const userData = await prepareMetaPixelUserData(conversionData.contact || {})

  // Add tracking IDs
  if (conversionData.fbp) {
    userData.fbp = conversionData.fbp
  }
  if (conversionData.fbc) {
    userData.fbc = conversionData.fbc
  }
  if (conversionData.ip_address) {
    userData.client_ip_address = conversionData.ip_address
  }
  if (conversionData.user_agent) {
    userData.client_user_agent = conversionData.user_agent
  }

  // Build event
  const event: MetaPixelEvent = {
    event_name: conversionData.event_name,
    event_time: Math.floor(Date.now() / 1000), // Unix timestamp
    action_source: 'chat', // Since it comes from WhatsApp/Instagram/etc
    user_data: userData,
    custom_data: {
      value: conversionData.event_value || 0,
      currency: 'BRL',
      content_name: conversionData.event_name,
      content_category: 'real_estate'
    }
  }

  // Send to Meta
  const response = await sendEventsToMeta(config, [event])

  // Check response
  if (response.events_dropped > 0) {
    console.warn(`⚠️ Meta dropped ${response.events_dropped} events`, response.messages)
  }

  console.log(`✅ Meta Pixel event sent: ${conversionData.event_name} (trace: ${response.fbtrace_id})`)

  return response
}

// ============================================================================
// API CLIENT
// ============================================================================

/**
 * Send events to Meta Conversions API
 */
async function sendEventsToMeta(
  config: MetaPixelConfig,
  events: MetaPixelEvent[]
): Promise<MetaPixelResponse> {
  const url = `https://graph.facebook.com/v18.0/${config.pixelId}/events`

  const payload: any = {
    data: events,
    access_token: config.accessToken
  }

  // Add test event code if in test mode
  if (config.testEventCode) {
    payload.test_event_code = config.testEventCode
    console.log('🧪 Sending test event to Meta')
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Meta Pixel API error (${response.status}): ${errorText}`)
  }

  const data = await response.json()

  return data as MetaPixelResponse
}

// ============================================================================
// EVENT NAME MAPPING
// ============================================================================

/**
 * Map our event names to Meta's standard events
 * https://developers.facebook.com/docs/meta-pixel/reference
 */
export function mapToMetaEventName(eventName: string): string {
  const mapping: Record<string, string> = {
    // Our events → Meta standard events
    'Lead': 'Lead',
    'QualifiedLead': 'SubmitApplication',
    'ScheduledVisit': 'Schedule',
    'Purchase': 'Purchase',
    'Contact': 'Contact',
    'ViewContent': 'ViewContent'
  }

  return mapping[eventName] || eventName
}

// ============================================================================
// BATCH SENDING
// ============================================================================

/**
 * Send multiple events in a single batch
 * Meta allows up to 1000 events per request
 */
export async function sendBatchToMetaPixel(
  conversions: ConversionData[]
): Promise<MetaPixelResponse> {
  const config: MetaPixelConfig = {
    pixelId: process.env.META_PIXEL_ID || '',
    accessToken: process.env.META_ACCESS_TOKEN || '',
    testEventCode: process.env.META_TEST_EVENT_CODE
  }

  if (!config.pixelId || !config.accessToken) {
    throw new Error('Meta Pixel not configured')
  }

  // Convert all to Meta events
  const events: MetaPixelEvent[] = await Promise.all(
    conversions.map(async (conv) => {
      const userData = await prepareMetaPixelUserData(conv.contact || {})
      
      if (conv.fbp) userData.fbp = conv.fbp
      if (conv.fbc) userData.fbc = conv.fbc
      if (conv.ip_address) userData.client_ip_address = conv.ip_address
      if (conv.user_agent) userData.client_user_agent = conv.user_agent

      return {
        event_name: mapToMetaEventName(conv.event_name),
        event_time: Math.floor(Date.now() / 1000),
        action_source: 'chat',
        user_data: userData,
        custom_data: {
          value: conv.event_value || 0,
          currency: 'BRL',
          content_name: conv.event_name
        }
      }
    })
  )

  // Split into chunks of 1000 (Meta's limit)
  const chunks: MetaPixelEvent[][] = []
  for (let i = 0; i < events.length; i += 1000) {
    chunks.push(events.slice(i, i + 1000))
  }

  // Send all chunks
  const responses: MetaPixelResponse[] = []
  for (const chunk of chunks) {
    const response = await sendEventsToMeta(config, chunk)
    responses.push(response)
  }

  // Combine responses
  return {
    events_received: responses.reduce((sum, r) => sum + r.events_received, 0),
    events_dropped: responses.reduce((sum, r) => sum + r.events_dropped, 0),
    messages: responses.flatMap(r => r.messages || []),
    fbtrace_id: responses[responses.length - 1]?.fbtrace_id || ''
  }
}

// ============================================================================
// TEST MODE
// ============================================================================

/**
 * Test Meta Pixel integration
 * Send a test event and verify it appears in Meta Events Manager
 */
export async function testMetaPixel(): Promise<void> {
  console.log('🧪 Testing Meta Pixel integration...')

  const testData: ConversionData = {
    event_name: 'Lead',
    event_type: 'meta_pixel',
    event_value: 100,
    contact: {
      email: 'test@example.com',
      phone: '+5511999999999',
      name: 'Test User'
    },
    fbp: 'fb.1.1234567890.1234567890',
    fbc: 'fb.1.1234567890.test123'
  }

  try {
    const response = await sendToMetaPixel(testData)
    console.log('✅ Test successful:', response)
    console.log(`🔍 Check Meta Events Manager: https://business.facebook.com/events_manager2/list/pixel/${process.env.META_PIXEL_ID}`)
  } catch (error) {
    console.error('❌ Test failed:', error)
    throw error
  }
}

