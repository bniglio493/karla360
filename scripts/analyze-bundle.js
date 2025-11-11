#!/usr/bin/env node

/**
 * Script para analisar bundle do Next.js
 * 
 * Executa análise de bundle e mostra os maiores chunks
 * 
 * Uso: npm run analyze:bundle
 */

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

console.log('📊 Analisando bundle do Next.js...')
console.log('')

try {
  // Verificar se .next existe
  if (!fs.existsSync(path.join(process.cwd(), '.next'))) {
    console.log('⚠️  .next não encontrado. Executando build primeiro...')
    console.log('')
    execSync('npm run build', { stdio: 'inherit' })
    console.log('')
  }

  // Análise básica: verificar tamanho do .next
  const nextDir = path.join(process.cwd(), '.next')
  const staticDir = path.join(nextDir, 'static')
  
  if (fs.existsSync(staticDir)) {
    const chunksDir = path.join(staticDir, 'chunks')
    
    if (fs.existsSync(chunksDir)) {
      const files = fs.readdirSync(chunksDir)
      const jsFiles = files.filter(f => f.endsWith('.js'))
      
      console.log('📦 Análise de Chunks:')
      console.log('')
      console.log(`Total de chunks JS: ${jsFiles.length}`)
      console.log('')
      
      // Listar maiores chunks
      const fileSizes = jsFiles.map(file => {
        const filePath = path.join(chunksDir, file)
        const stats = fs.statSync(filePath)
        return {
          name: file,
          size: stats.size,
          sizeMB: (stats.size / 1024 / 1024).toFixed(2)
        }
      }).sort((a, b) => b.size - a.size)
      
      console.log('🔝 Top 10 maiores chunks:')
      console.log('')
      console.log('┌──────────────────────────────────────┬──────────────┐')
      console.log('│ Chunk                                │ Tamanho      │')
      console.log('├──────────────────────────────────────┼──────────────┤')
      
      fileSizes.slice(0, 10).forEach((file, index) => {
        const name = file.name.substring(0, 40).padEnd(40)
        const size = `${file.sizeMB} MB`.padEnd(12)
        console.log(`│ ${name} │ ${size} │`)
      })
      
      console.log('└──────────────────────────────────────┴──────────────┘')
      console.log('')
      
      const totalSize = fileSizes.reduce((sum, f) => sum + f.size, 0)
      console.log(`📊 Tamanho total de chunks JS: ${(totalSize / 1024 / 1024).toFixed(2)} MB`)
      console.log('')
    }
  }

  // Verificar se @next/bundle-analyzer está disponível
  try {
    require('@next/bundle-analyzer')
    console.log('✅ @next/bundle-analyzer disponível')
    console.log('')
    console.log('💡 Para análise visual detalhada:')
    console.log('   1. Execute: ANALYZE=true npm run build')
    console.log('   2. Acesse: http://localhost:3000')
    console.log('')
  } catch (e) {
    console.log('💡 Para análise visual mais detalhada:')
    console.log('   npm install --save-dev @next/bundle-analyzer')
    console.log('   E configure no next.config.js')
    console.log('')
  }

  // Dicas de otimização
  console.log('🎯 Dicas de Otimização:')
  console.log('')
  console.log('1. Use dynamic imports para componentes pesados:')
  console.log('   const HeavyComponent = dynamic(() => import("./HeavyComponent"))')
  console.log('')
  console.log('2. Lazy load rotas secundárias')
  console.log('3. Remova dependências não utilizadas')
  console.log('4. Use tree-shaking com ESM modules')
  console.log('')
  
} catch (error) {
  console.error('❌ Erro ao analisar bundle:', error.message)
  process.exit(1)
}

