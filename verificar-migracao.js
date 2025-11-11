const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'http://localhost:54321'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'

const supabase = createClient(supabaseUrl, supabaseKey)

async function verificarMigracao() {
  try {
    console.log('🔍 Verificando se a migração foi aplicada...\n')
    
    // Campos que devem existir após a migração
    const camposEsperados = [
      'videos',
      'virtual_tour_url',
      'neighborhood',
      'zip_code',
      'street',
      'condominium_fee',
      'iptu',
      'suites',
      'furnished',
      'accepts_pets',
      'has_pool',
      'has_gym',
      'property_code',
      'year_built',
      'floor',
      'available_from'
    ]
    
    // Buscar uma propriedade para verificar se os campos existem
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .limit(1)
      .single()
    
    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.log('⚠️  Erro ao verificar:', error.message)
      return
    }
    
    // Verificar quais campos existem
    const camposExistentes = []
    if (data) {
      for (const campo of camposEsperados) {
        if (data.hasOwnProperty(campo)) {
          camposExistentes.push(campo)
        }
      }
    }
    
    console.log(`✅ Campos encontrados: ${camposExistentes.length}/${camposEsperados.length}`)
    console.log(`\n📋 Campos verificados:`)
    camposEsperados.forEach(campo => {
      const status = camposExistentes.includes(campo) ? '✅' : '❌'
      console.log(`${status} ${campo}`)
    })
    
    if (camposExistentes.length === camposEsperados.length) {
      console.log(`\n🎉 SUCESSO! Migração aplicada corretamente!`)
    } else if (camposExistentes.length > 0) {
      console.log(`\n⚠️  Migração parcialmente aplicada`)
    } else {
      console.log(`\n❌ Migração NÃO foi aplicada ainda`)
      console.log(`\n📝 Como aplicar:`)
      console.log(`1. Acesse: http://localhost:54323`)
      console.log(`2. Vá em SQL Editor`)
      console.log(`3. Cole o conteúdo de: MIGRACAO_PROPRIEDADES.sql`)
      console.log(`4. Clique em Run`)
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message)
  }
}

verificarMigracao()

