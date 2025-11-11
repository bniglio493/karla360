import { createBrowserClient } from '@supabase/ssr'
import { Database } from '@/lib/database.types'

export function createClient() {
  // Usar a implementação PADRÃO do @supabase/ssr sem customização
  // Isso vai usar cookies automaticamente de forma correta
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// Export para compatibilidade - mas agora é uma função
export const supabase = createClient