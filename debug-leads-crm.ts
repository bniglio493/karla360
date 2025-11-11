// Script para debugar por que leads não aparecem no CRM
// Execute no console do navegador quando estiver na página /dashboard/corretor/crm

import { createClient } from '@/lib/supabase/client'

const supabase = createClient()

// 1. Verificar usuário autenticado
const { data: { user } } = await supabase.auth.getUser()
console.log('👤 Usuário autenticado:', user?.id, user?.email)

// 2. Verificar organização do usuário
const { data: userData } = await supabase
  .from('users')
  .select('id, email, primary_organization_id')
  .eq('id', user?.id)
  .maybeSingle()

console.log('📋 Dados do usuário:', userData)

// 3. Verificar membership
const { data: membership } = await supabase
  .from('memberships')
  .select('organization_id, is_active')
  .eq('user_id', user?.id)
  .eq('is_active', true)
  .maybeSingle()

console.log('🔗 Membership:', membership)

const orgId = userData?.primary_organization_id || membership?.organization_id
console.log('🏢 Organization ID que será usado:', orgId)

// 4. Verificar leads no banco
const { data: leads, error: leadsError } = await supabase
  .from('leads')
  .select('*')
  .eq('organization_id', orgId || '00000000-0000-0000-0000-000000000001')
  .order('created_at', { ascending: false })
  .limit(10)

console.log('📊 Leads encontrados:', leads?.length, leads)
console.log('❌ Erro ao buscar leads:', leadsError)

// 5. Verificar lead específico
const { data: specificLead, error: specificError } = await supabase
  .from('leads')
  .select('*')
  .eq('id', 'cb3cfb33-f2e3-4474-8d81-80a43c03b667')
  .maybeSingle()

console.log('🎯 Lead específico:', specificLead)
console.log('❌ Erro ao buscar lead específico:', specificError)

