'use client'

import { ShowcaseWithProperty, ShowcaseTemplate as TemplateType } from '@/types/db'
import { ModernTemplate } from './templates/ModernTemplate'
import { LuxuryTemplate } from './templates/LuxuryTemplate'
import { MinimalistTemplate } from './templates/MinimalistTemplate'
import { TrackingScripts } from './TrackingScripts'

interface ShowcaseTemplateProps {
  showcase: ShowcaseWithProperty
  templateType: TemplateType
}

export function ShowcaseTemplate({ showcase, templateType }: ShowcaseTemplateProps) {
  const renderTemplate = () => {
    switch (templateType) {
      case 'modern':
        return <ModernTemplate showcase={showcase} />
      case 'luxury':
        return <LuxuryTemplate showcase={showcase} />
      case 'minimalist':
        return <MinimalistTemplate showcase={showcase} />
      default:
        return <ModernTemplate showcase={showcase} />
    }
  }

  return (
    <>
      {renderTemplate()}
      <TrackingScripts 
        metaPixelId={showcase.meta_pixel_id}
        googleTrackingId={showcase.google_tracking_id}
        googleTagManagerId={showcase.google_tag_manager_id}
      />
    </>
  )
}
