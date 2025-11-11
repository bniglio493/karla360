import { createServiceClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    // Usar Service Client para contornar RLS
    const supabase = createServiceClient();
    
    // Buscar primeira organização disponível
    const { data: organization, error } = await supabase
      .from('organizations')
      .select('id, name')
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('Error fetching default organization:', error);
      return Response.json({ 
        success: false, 
        error: 'Failed to fetch organization' 
      }, { status: 500 });
    }

    if (!organization) {
      // Criar organização padrão se não existir
      const { data: newOrg, error: createError } = await supabase
        .from('organizations')
        .insert([{
          name: 'Karla360 - Organização Padrão',
          slug: 'karla360-default',
          created_by: '00000000-0000-0000-0000-000000000004',
          updated_by: '00000000-0000-0000-0000-000000000004'
        }])
        .select('id, name')
        .single();

      if (createError) {
        console.error('Error creating default organization:', createError);
        return Response.json({ 
          success: false, 
          error: 'Failed to create organization' 
        }, { status: 500 });
      }

      console.log('✅ Created default organization:', newOrg);
      return Response.json({ 
        success: true, 
        organizationId: newOrg.id,
        organizationName: newOrg.name
      });
    }

    console.log('✅ Using existing organization:', organization);
    return Response.json({ 
      success: true, 
      organizationId: organization.id,
      organizationName: organization.name
    });

  } catch (error: any) {
    console.error('Unexpected error in default-organization API:', error);
    return Response.json({ 
      success: false, 
      error: error.message || 'Unknown error' 
    }, { status: 500 });
  }
}

