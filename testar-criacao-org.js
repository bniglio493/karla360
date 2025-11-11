const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Erro: Variáveis de ambiente do Supabase não configuradas.');
  process.exit(1);
}

async function testOrgCreation() {
  console.log('\n🧪 Testando criação de organização...\n');

  // 1. Fazer login como corretor
  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: 'corretor@karla360.com',
    password: 'senha123',
  });

  if (authError) {
    console.error('❌ Erro ao fazer login:', authError.message);
    return;
  }

  console.log('✅ Login realizado com sucesso!');
  console.log(`   User ID: ${authData.user.id}`);

  // 2. Verificar se usuário já tem organização
  const { data: existingOrgs, error: findError } = await supabase
    .from('organizations')
    .select('id, name, slug')
    .eq('created_by', authData.user.id);

  if (findError) {
    console.error('❌ Erro ao buscar organizações:', findError.message);
    return;
  }

  if (existingOrgs && existingOrgs.length > 0) {
    console.log(`\n✅ Usuário já tem ${existingOrgs.length} organização(ões):`);
    existingOrgs.forEach(org => {
      console.log(`   - ${org.name} (ID: ${org.id.slice(0, 8)}...)`);
    });
  } else {
    console.log('\n📝 Usuário não tem organização ainda. Criando...');

    // 3. Criar nova organização
    const orgName = `Organização Teste ${Date.now()}`;
    const orgSlug = `org-test-${Date.now()}`;

    const { data: newOrg, error: orgError } = await supabase
      .from('organizations')
      .insert({
        name: orgName,
        slug: orgSlug,
        created_by: authData.user.id,
        updated_by: authData.user.id,
      })
      .select()
      .single();

    if (orgError) {
      console.error('❌ Erro ao criar organização:', orgError.message);
      console.error('   Código:', orgError.code);
      console.error('   Detalhes:', orgError.details);
      return;
    }

    console.log('✅ Organização criada com sucesso!');
    console.log(`   Nome: ${newOrg.name}`);
    console.log(`   ID: ${newOrg.id}`);
    console.log(`   Slug: ${newOrg.slug}`);

    // 4. Verificar se membership foi criado automaticamente
    await new Promise(resolve => setTimeout(resolve, 1000)); // Dar tempo pro trigger executar

    const { data: memberships, error: memberError } = await supabase
      .from('memberships')
      .select('id, role')
      .eq('user_id', authData.user.id)
      .eq('organization_id', newOrg.id);

    if (memberError) {
      console.error('⚠️ Erro ao verificar membership:', memberError.message);
    } else if (memberships && memberships.length > 0) {
      console.log('✅ Membership criado automaticamente!');
      console.log(`   Role: ${memberships[0].role}`);
    } else {
      console.log('⚠️ Membership NÃO foi criado automaticamente');
    }
  }

  console.log('\n✅ TESTE CONCLUÍDO!\n');
}

testOrgCreation();

