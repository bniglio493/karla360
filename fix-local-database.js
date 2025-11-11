#!/usr/bin/env node

// Script para corrigir o banco Supabase local
const { createClient } = require('@supabase/supabase-js')

// Configurações do Supabase local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321'
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

console.log('🔧 Corrigindo banco Supabase LOCAL...')
console.log('URL:', supabaseUrl)
console.log('Key:', supabaseKey ? 'Encontrada' : 'NÃO ENCONTRADA')

if (!supabaseKey) {
  console.log('❌ Chave do Supabase não encontrada!')
  console.log('Verifique as variáveis de ambiente:')
  console.log('- NEXT_PUBLIC_SUPABASE_URL')
  console.log('- SUPABASE_SERVICE_ROLE_KEY ou NEXT_PUBLIC_SUPABASE_ANON_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function fixDatabase() {
  try {
    console.log('📋 Passo 1: Verificando enum message_channel...')
    
    // Verificar se o enum existe
    const { data: enumCheck, error: enumError } = await supabase
      .rpc('exec_sql', { sql: "SELECT typname FROM pg_type WHERE typname = 'message_channel';" })
    
    if (enumError) {
      console.log('⚠️  Função exec_sql não disponível, tentando abordagem alternativa...')
      
      // Tentar criar o enum via inserção de teste
      console.log('📋 Passo 2: Criando enum message_channel...')
      
      // Primeiro, vamos tentar inserir uma mensagem para ver o erro exato
      const { data: testData, error: testError } = await supabase
        .from('messages')
        .insert({
          organization_id: '00000000-0000-0000-0000-000000000001',
          contact_id: 'c74f5d68-1812-44c1-8f72-e78583f2d968',
          content: 'Teste de correção',
          direction: 'INBOUND',
          channel: 'WHATSAPP',
          thread_id: '+5511999888777',
          status: 'DELIVERED',
          created_at: new Date().toISOString(),
          created_by: '00000000-0000-0000-0000-000000000004'
        })
        .select()
        .single()
      
      console.log('Resultado do teste:', { data: testData, error: testError })
      
      if (testError && testError.message.includes('operator does not exist: channel_type = message_channel')) {
        console.log('✅ Confirmado: Problema é o enum channel_type vs message_channel')
        console.log('')
        console.log('🔧 SOLUÇÃO MANUAL NECESSÁRIA:')
        console.log('1. Acesse o Supabase Studio local: http://localhost:54323')
        console.log('2. Vá para SQL Editor')
        console.log('3. Execute este SQL:')
        console.log('')
        console.log('CREATE TYPE message_channel AS ENUM (\'WHATSAPP\', \'SMS\', \'EMAIL\', \'INSTAGRAM\');')
        console.log('ALTER TABLE messages ALTER COLUMN channel TYPE message_channel USING channel::text::message_channel;')
        console.log('ALTER TABLE messages ALTER COLUMN channel SET NOT NULL;')
        console.log('')
        console.log('4. Depois execute: node fix-local-database.js')
      } else if (testData) {
        console.log('🎉 SUCESSO! O banco já está funcionando!')
      } else {
        console.log('❌ Erro inesperado:', testError)
      }
    } else {
      console.log('✅ Enum message_channel existe:', enumCheck)
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message)
  }
}

fixDatabase()

















