import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ShowcaseWithProperty } from '@/types/db'
import { ShowcaseTemplate } from './components/ShowcaseTemplate'

interface PageProps {
  params: {
    slug: string
  }
}

export default async function ShowcasePage({ params }: PageProps) {
  const supabase = createClient()
  
  // Fetch showcase data
  const { data: showcase, error } = await supabase
    .from('showcases')
    .select(`
      *,
      properties (
        id,
        title,
        address,
        price,
        bedrooms,
        bathrooms,
        area,
        features,
        description,
        images
      )
    `)
    .eq('slug', params.slug)
    .eq('is_active', true)
    .eq('is_public', true)
    .single()

  if (error || !showcase) {
    notFound()
  }

  // Increment view count
  await supabase
    .from('showcases')
    .update({ view_count: showcase.view_count + 1 })
    .eq('id', showcase.id)

  return (
    <ShowcaseTemplate 
      showcase={showcase as ShowcaseWithProperty}
      templateType={showcase.template_type}
    />
  )
}

export async function generateMetadata({ params }: PageProps) {
  const supabase = createClient()
  
  const { data: showcase } = await supabase
    .from('showcases')
    .select('meta_title, meta_description, title')
    .eq('slug', params.slug)
    .eq('is_active', true)
    .eq('is_public', true)
    .single()

  if (!showcase) {
    return {
      title: 'Página não encontrada',
      description: 'A página solicitada não foi encontrada.'
    }
  }

  return {
    title: showcase.meta_title || showcase.title,
    description: showcase.meta_description || 'Landing page personalizada para propriedade imobiliária',
    openGraph: {
      title: showcase.meta_title || showcase.title,
      description: showcase.meta_description || 'Landing page personalizada para propriedade imobiliária',
      type: 'website',
    },
  }
}
