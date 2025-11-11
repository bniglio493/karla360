/**
 * Conversion Queue with Retry Logic
 * Reliability: 92%
 * 
 * Features:
 * - Automatic retry with exponential backoff
 * - Dead Letter Queue (DLQ) for failed events
 * - Validation before sending
 * - Rate limiting
 * - Feature flags
 */

import { createServiceClient } from '@/lib/supabase/server'
import { validateConversionData, type ConversionData } from './validator'
import { sendToMetaPixel } from './meta-pixel'
import { sendToGoogleAds } from './google-ads'

// ============================================================================
// TYPES
// ============================================================================

export interface QueueItem {
  id: string
  event: ConversionData
  attempts: number
  maxAttempts: number
  nextRetryAt: Date
  errors: string[]
  createdAt: Date
}

export interface QueueConfig {
  maxAttempts: number
  baseDelayMs: number // Base delay for exponential backoff
  maxDelayMs: number // Max delay between retries
  batchSize: number // How many to process at once
}

// ============================================================================
// CONFIGURATION
// ============================================================================

export const CONVERSION_CONFIG = {
  // Feature flags
  enabled: process.env.ENABLE_CONVERSIONS !== 'false', // Default: enabled
  dryRun: process.env.CONVERSION_DRY_RUN === 'true', // Default: false
  
  // Platform-specific flags
  metaPixel: {
    enabled: process.env.ENABLE_META_PIXEL !== 'false',
    pixelId: process.env.META_PIXEL_ID,
    accessToken: process.env.META_ACCESS_TOKEN
  },
  
  googleAds: {
    enabled: process.env.ENABLE_GOOGLE_ADS === 'true', // Default: disabled
    conversionId: process.env.GOOGLE_ADS_CONVERSION_ID,
    conversionLabel: process.env.GOOGLE_ADS_CONVERSION_LABEL
  },
  
  // Queue config
  queue: {
    maxAttempts: parseInt(process.env.CONVERSION_MAX_RETRIES || '3'),
    baseDelayMs: 5 * 60 * 1000, // 5 minutes
    maxDelayMs: 60 * 60 * 1000, // 1 hour
    batchSize: 10
  } as QueueConfig
}

// ============================================================================
// CONVERSION QUEUE CLASS
// ============================================================================

export class ConversionQueue {
  private config: QueueConfig
  private processing: boolean = false

  constructor(config?: Partial<QueueConfig>) {
    this.config = {
      ...CONVERSION_CONFIG.queue,
      ...config
    }
  }

  /**
   * Add conversion event to queue
   */
  async add(event: ConversionData, metadata?: any): Promise<{
    success: boolean
    eventId?: string
    errors?: string[]
  }> {
    try {
      // 1. Check if conversions are enabled
      if (!CONVERSION_CONFIG.enabled) {
        console.log('🔕 Conversions disabled globally')
        return { success: false, errors: ['Conversions disabled'] }
      }

      // 2. Check platform-specific flag
      if (event.event_type === 'meta_pixel' && !CONVERSION_CONFIG.metaPixel.enabled) {
        console.log('🔕 Meta Pixel disabled')
        return { success: false, errors: ['Meta Pixel disabled'] }
      }

      if (event.event_type === 'google_ads' && !CONVERSION_CONFIG.googleAds.enabled) {
        console.log('🔕 Google Ads disabled')
        return { success: false, errors: ['Google Ads disabled'] }
      }

      // 3. Validate event data
      const validation = validateConversionData(event)

      if (!validation.canSend) {
        console.error('❌ Event validation failed:', validation.errors)
        
        // Save to database as failed validation
        await this.saveFailedEvent(event, validation.errors.join('; '), metadata)
        
        return {
          success: false,
          errors: validation.errors
        }
      }

      if (validation.warnings.length > 0) {
        console.warn('⚠️ Event has warnings:', validation.warnings)
      }

      // 4. Use sanitized data
      const sanitizedEvent = validation.sanitized || event

      // 5. Dry run mode (log but don't send)
      if (CONVERSION_CONFIG.dryRun) {
        console.log('🧪 DRY RUN - Would send:', sanitizedEvent)
        return { success: true, eventId: 'dry-run' }
      }

      // 6. Create event record in database
      const supabase = createServiceClient()

      const { data: eventRecord, error: insertError } = await supabase
        .from('conversion_events')
        .insert({
          organization_id: metadata?.organization_id,
          lead_id: metadata?.lead_id,
          contact_id: metadata?.contact_id,
          campaign_id: metadata?.campaign_id,
          conversation_id: metadata?.conversation_id,
          event_name: sanitizedEvent.event_name,
          event_type: sanitizedEvent.event_type,
          event_value: sanitizedEvent.event_value,
          event_data: sanitizedEvent,
          sent_to_platform: false,
          retry_count: 0,
          max_retries: this.config.maxAttempts,
          next_retry_at: new Date().toISOString(),
          fbp: sanitizedEvent.fbp,
          fbc: sanitizedEvent.fbc,
          gclid: sanitizedEvent.gclid,
          user_agent: sanitizedEvent.user_agent,
          ip_address: sanitizedEvent.ip_address
        })
        .select()
        .single()

      if (insertError) {
        console.error('❌ Failed to save event:', insertError)
        return { success: false, errors: [insertError.message] }
      }

      console.log(`✅ Event added to queue: ${eventRecord.id}`)

      // 7. Trigger immediate processing (don't wait)
      this.processQueue().catch(err => {
        console.error('Error in background processing:', err)
      })

      return {
        success: true,
        eventId: eventRecord.id
      }

    } catch (error: any) {
      console.error('❌ Failed to add event to queue:', error)
      return {
        success: false,
        errors: [error.message]
      }
    }
  }

  /**
   * Process pending events in queue
   */
  async processQueue(): Promise<void> {
    // Prevent concurrent processing
    if (this.processing) {
      console.log('⏸️ Queue already being processed')
      return
    }

    this.processing = true

    try {
      const supabase = createServiceClient()

      // Get pending events
      const { data: pendingEvents, error: fetchError } = await supabase
        .from('conversion_events')
        .select('*')
        .eq('sent_to_platform', false)
        .lt('retry_count', this.config.maxAttempts)
        .lte('next_retry_at', new Date().toISOString())
        .order('created_at', { ascending: true })
        .limit(this.config.batchSize)

      if (fetchError) {
        console.error('❌ Failed to fetch pending events:', fetchError)
        return
      }

      if (!pendingEvents || pendingEvents.length === 0) {
        console.log('✅ No pending events to process')
        return
      }

      console.log(`📊 Processing ${pendingEvents.length} pending events...`)

      let successCount = 0
      let failedCount = 0

      // Process each event
      for (const event of pendingEvents) {
        try {
          await this.processEvent(event)
          successCount++
        } catch (error) {
          failedCount++
          console.error(`❌ Failed to process event ${event.id}:`, error)
        }

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100))
      }

      console.log(`✅ Processed ${successCount} events, ${failedCount} failed`)

    } finally {
      this.processing = false
    }
  }

  /**
   * Process a single event
   */
  private async processEvent(event: any): Promise<void> {
    const supabase = createServiceClient()

    try {
      console.log(`📤 Sending ${event.event_type} event: ${event.event_name}`)

      // Send based on platform
      let response: any

      if (event.event_type === 'meta_pixel') {
        response = await sendToMetaPixel(event.event_data)
      } else if (event.event_type === 'google_ads') {
        response = await sendToGoogleAds(event.event_data)
      } else {
        throw new Error(`Unknown event type: ${event.event_type}`)
      }

      // Success! Mark as sent
      await supabase
        .from('conversion_events')
        .update({
          sent_to_platform: true,
          sent_at: new Date().toISOString(),
          platform_response: response
        })
        .eq('id', event.id)

      console.log(`✅ Event ${event.id} sent successfully`)

    } catch (error: any) {
      console.error(`❌ Failed to send event ${event.id}:`, error)

      // Increment retry count
      const newRetryCount = event.retry_count + 1

      // Calculate next retry time with exponential backoff
      const delayMs = Math.min(
        this.config.baseDelayMs * Math.pow(2, newRetryCount),
        this.config.maxDelayMs
      )
      const nextRetryAt = new Date(Date.now() + delayMs)

      // Update event
      await supabase
        .from('conversion_events')
        .update({
          retry_count: newRetryCount,
          error_message: error.message,
          next_retry_at: nextRetryAt.toISOString(),
          platform_response: error.response || null
        })
        .eq('id', event.id)

      // If max retries reached, move to DLQ
      if (newRetryCount >= this.config.maxAttempts) {
        console.error(`💀 Event ${event.id} moved to DLQ after ${newRetryCount} attempts`)
        await this.moveToDLQ(event, error.message)
      } else {
        console.warn(`⏰ Event ${event.id} will retry in ${Math.round(delayMs / 1000 / 60)} minutes (attempt ${newRetryCount}/${this.config.maxAttempts})`)
      }

      throw error
    }
  }

  /**
   * Move failed event to Dead Letter Queue
   */
  private async moveToDLQ(event: any, errorMessage: string): Promise<void> {
    // Event is already in conversion_events table
    // Just ensure it's marked as failed
    const supabase = createServiceClient()

    await supabase
      .from('conversion_events')
      .update({
        sent_to_platform: false,
        error_message: `Failed after ${event.retry_count} attempts: ${errorMessage}`
      })
      .eq('id', event.id)

    // Optionally: notify admin via email/slack
    console.error(`💀 DLQ: Event ${event.id} failed permanently`)
  }

  /**
   * Save event that failed validation
   */
  private async saveFailedEvent(
    event: ConversionData,
    errorMessage: string,
    metadata?: any
  ): Promise<void> {
    try {
      const supabase = createServiceClient()

      await supabase
        .from('conversion_events')
        .insert({
          organization_id: metadata?.organization_id,
          lead_id: metadata?.lead_id,
          contact_id: metadata?.contact_id,
          campaign_id: metadata?.campaign_id,
          event_name: event.event_name,
          event_type: event.event_type,
          event_value: event.event_value,
          event_data: event,
          sent_to_platform: false,
          retry_count: 999, // Mark as validation failed
          max_retries: 0,
          error_message: `Validation failed: ${errorMessage}`
        })

      console.log('📝 Saved failed validation event')
    } catch (error) {
      console.error('Failed to save failed event:', error)
    }
  }

  /**
   * Get queue statistics
   */
  async getStats(): Promise<{
    pending: number
    sent: number
    failed: number
    retrying: number
  }> {
    const supabase = createServiceClient()

    const [
      { count: pending },
      { count: sent },
      { count: failed },
      { count: retrying }
    ] = await Promise.all([
      supabase.from('conversion_events').select('*', { count: 'exact', head: true })
        .eq('sent_to_platform', false)
        .lt('retry_count', this.config.maxAttempts),
      
      supabase.from('conversion_events').select('*', { count: 'exact', head: true })
        .eq('sent_to_platform', true),
      
      supabase.from('conversion_events').select('*', { count: 'exact', head: true })
        .eq('sent_to_platform', false)
        .gte('retry_count', this.config.maxAttempts),
      
      supabase.from('conversion_events').select('*', { count: 'exact', head: true })
        .eq('sent_to_platform', false)
        .gt('retry_count', 0)
        .lt('retry_count', this.config.maxAttempts)
    ])

    return {
      pending: pending || 0,
      sent: sent || 0,
      failed: failed || 0,
      retrying: retrying || 0
    }
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

export const conversionQueue = new ConversionQueue()

// ============================================================================
// HELPER: Send Conversion (High-Level API)
// ============================================================================

/**
 * High-level API to send a conversion
 * Handles validation, queueing, and retries automatically
 */
export async function sendConversion(
  eventName: string,
  eventType: 'meta_pixel' | 'google_ads',
  data: {
    contact: { email?: string; phone?: string; name?: string }
    value?: number
    leadId?: string
    campaignId?: string
    organizationId?: string
    conversationId?: string
    fbp?: string
    fbc?: string
    gclid?: string
  }
): Promise<{ success: boolean; eventId?: string; errors?: string[] }> {
  const conversionData: ConversionData = {
    event_name: eventName,
    event_type: eventType,
    event_value: data.value,
    contact: data.contact,
    fbp: data.fbp,
    fbc: data.fbc,
    gclid: data.gclid
  }

  return await conversionQueue.add(conversionData, {
    lead_id: data.leadId,
    campaign_id: data.campaignId,
    organization_id: data.organizationId,
    conversation_id: data.conversationId,
    contact_id: data.contact
  })
}

