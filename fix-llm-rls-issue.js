#!/usr/bin/env node

/**
 * Fix LLM Providers RLS Issue
 * 
 * This script fixes the 403 Forbidden error when creating LLM providers by:
 * 1. Updating RLS policies to be more permissive for authenticated users
 * 2. Creating user records for auth users that don't have them
 * 3. Setting up a trigger to auto-create users in the future
 */

const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

// Supabase configuration (local)
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321'
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'

console.log('🔧 Starting LLM RLS Fix...')
console.log(`📍 Supabase URL: ${SUPABASE_URL}`)

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function executeSQLFile(filename) {
  console.log(`\n📄 Executing ${filename}...`)
  
  const filepath = path.join(__dirname, filename)
  const sql = fs.readFileSync(filepath, 'utf8')
  
  // Split by semicolon and filter out empty statements
  const statements = sql
    .split(';')
    .map(s => s.trim())
    .filter(s => s && !s.startsWith('--') && s.length > 0)
  
  for (let i = 0; i < statements.length; i++) {
    const statement = statements[i]
    if (statement.length === 0) continue
    
    console.log(`  Executing statement ${i + 1}/${statements.length}...`)
    
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: statement + ';' })
      .catch(async () => {
        // If rpc doesn't work, try direct query
        return await supabase.from('_sql').select('*').limit(0).then(() => {
          // Fallback: use raw SQL execution
          return fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'apikey': SUPABASE_SERVICE_KEY,
              'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
            },
            body: JSON.stringify({ sql_query: statement + ';' })
          }).then(r => r.json())
        })
      })
    
    if (error) {
      console.error(`  ❌ Error:`, error.message || error)
      // Continue anyway for some errors
      if (error.message && (
        error.message.includes('already exists') ||
        error.message.includes('does not exist')
      )) {
        console.log(`  ⚠️  Continuing despite error...`)
      }
    } else {
      console.log(`  ✅ Success`)
    }
  }
}

async function main() {
  try {
    // Step 1: Fix RLS policies
    console.log('\n🔐 Step 1: Updating RLS policies for llm_providers...')
    await executeSQLFile('fix-llm-providers-rls.sql')
    
    // Step 2: Create users from auth
    console.log('\n👤 Step 2: Creating user records and triggers...')
    await executeSQLFile('create-user-from-auth.sql')
    
    // Step 3: Verify
    console.log('\n✅ Step 3: Verifying changes...')
    
    // Check if we have any auth users
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers()
    if (authError) {
      console.error('  ❌ Could not list auth users:', authError.message)
    } else {
      console.log(`  📊 Found ${authUsers.users.length} auth users`)
    }
    
    // Check if we have users in public.users
    const { data: publicUsers, error: usersError } = await supabase
      .from('users')
      .select('id, email, primary_organization_id')
    
    if (usersError) {
      console.error('  ❌ Could not list public users:', usersError.message)
    } else {
      console.log(`  📊 Found ${publicUsers.length} users in public.users table`)
      if (publicUsers.length > 0) {
        console.log('  Users:')
        publicUsers.forEach(u => {
          console.log(`    - ${u.email} (org: ${u.primary_organization_id})`)
        })
      }
    }
    
    // Check default organization
    const { data: defaultOrg, error: orgError } = await supabase
      .from('organizations')
      .select('id, name, slug')
      .eq('id', '00000000-0000-0000-0000-000000000001')
      .maybeSingle()
    
    if (defaultOrg) {
      console.log(`  ✅ Default organization exists: ${defaultOrg.name}`)
    } else {
      console.log(`  ⚠️  Default organization not found`)
    }
    
    console.log('\n✨ All done!')
    console.log('\n📝 Next steps:')
    console.log('  1. Refresh your browser page (http://localhost:3001/admin/llm-config)')
    console.log('  2. Try creating a new LLM provider')
    console.log('  3. If you still get 403, check the browser console for more details')
    
  } catch (error) {
    console.error('\n❌ Fatal error:', error)
    process.exit(1)
  }
}

main()

