// ============================================
// API ROUTE - GERENCIAMENTO DE PORTALS
// ============================================

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { PortalManager } from '@/lib/portals/portal-manager'
import { PortalType, PortalCredentials } from '@/lib/portals/types'

// Instância global do gerenciador de portals
const portalManager = new PortalManager()

export async function GET(request: NextRequest) {
  try {
    // TEMPORÁRIO: Desabilitar autenticação para testes
    // const supabase = await createClient()
    // const { data: { user }, error: authError } = await supabase.auth.getUser()

    // if (authError || !user) {
    //   return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    // }

    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action')

    switch (action) {
      case 'status':
        return await getConnectorStatus()
      
      case 'test':
        return await testConnections()
      
      case 'list':
        return await listAvailablePortals()
      
      default:
        return NextResponse.json({ error: 'Ação não especificada' }, { status: 400 })
    }
  } catch (error) {
    console.error('Erro na API de portals:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    // TEMPORÁRIO: Desabilitar autenticação para testes
    // const supabase = await createClient()
    // const { data: { user }, error: authError } = await supabase.auth.getUser()

    // if (authError || !user) {
    //   return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    // }

    const body = await request.json()
    const { action, portalType, credentials } = body

    switch (action) {
      case 'add':
        return await addConnector(portalType, credentials)
      
      case 'remove':
        return await removeConnector(portalType)
      
      case 'update':
        return await updateCredentials(portalType, credentials)
      
      default:
        return NextResponse.json({ error: 'Ação não especificada' }, { status: 400 })
    }
  } catch (error) {
    console.error('Erro na API de portals:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

// ============================================
// HANDLERS
// ============================================

async function getConnectorStatus() {
  const status = portalManager.getConnectorStatus()
  const statusArray = Array.from(status.entries()).map(([type, data]) => ({
    portalType: type,
    ...data
  }))

  return NextResponse.json({
    success: true,
    connectors: statusArray,
    total: statusArray.length
  })
}

async function testConnections() {
  const results = await portalManager.testAllConnections()
  const testResults = Array.from(results.entries()).map(([type, success]) => ({
    portalType: type,
    connected: success,
    timestamp: new Date().toISOString()
  }))

  return NextResponse.json({
    success: true,
    testResults,
    total: testResults.length,
    connected: testResults.filter(r => r.connected).length
  })
}

async function listAvailablePortals() {
  const supportedPortals = portalManager.getSupportedPortals()
  const portalConfigs = supportedPortals.map(type => {
    const config = portalManager.getPortalConfig(type)
    return {
      type,
      name: config.name,
      country: config.country,
      authType: config.authType,
      supportedOperations: config.supportedOperations,
      rateLimit: config.rateLimit
    }
  })

  return NextResponse.json({
    success: true,
    portals: portalConfigs,
    total: portalConfigs.length
  })
}

async function addConnector(portalType: PortalType, credentials: PortalCredentials) {
  if (!portalManager.isPortalSupported(portalType)) {
    return NextResponse.json({ 
      error: `Portal ${portalType} não suportado` 
    }, { status: 400 })
  }

  const success = await portalManager.addConnector(portalType, credentials)
  
  if (success) {
    return NextResponse.json({
      success: true,
      message: `Conector ${portalType} adicionado com sucesso`
    })
  } else {
    return NextResponse.json({
      success: false,
      error: `Falha ao adicionar conector ${portalType}`
    }, { status: 400 })
  }
}

async function removeConnector(portalType: PortalType) {
  portalManager.removeConnector(portalType)
  
  return NextResponse.json({
    success: true,
    message: `Conector ${portalType} removido com sucesso`
  })
}

async function updateCredentials(portalType: PortalType, credentials: Partial<PortalCredentials>) {
  const success = portalManager.updateCredentials(portalType, credentials)
  
  if (success) {
    return NextResponse.json({
      success: true,
      message: `Credenciais do ${portalType} atualizadas com sucesso`
    })
  } else {
    return NextResponse.json({
      success: false,
      error: `Conector ${portalType} não encontrado`
    }, { status: 404 })
  }
}
