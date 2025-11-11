const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function limpar() {
  const { data: leads } = await supabase.from('leads').select('id, full_name').eq('full_name', 'Bruno Angelo Niglio').limit(1);
  if (leads && leads.length > 0) {
    await supabase.from('leads').delete().eq('id', leads[0].id);
    console.log('✅ Lead de teste removido');
  }
}
limpar().catch(() => {});
