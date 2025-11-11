import { createServiceClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    const {
      organization_id,
      name,
      provider_type,
      api_key,
      base_url,
      models,
      cost_per_1k_tokens,
      max_tokens,
      is_active,
      created_by,
      updated_by
    } = body;

    // Validação básica
    if (!organization_id || !name || !api_key || !base_url) {
      return Response.json({ 
        success: false, 
        error: 'Campos obrigatórios: organization_id, name, api_key, base_url' 
      }, { status: 400 });
    }

    // Usar Service Client para contornar RLS
    const supabase = createServiceClient();
    
    // Inserir provedor LLM
    const { data, error } = await supabase
      .from('llm_providers')
      .insert([{
        organization_id,
        name,
        provider_type: provider_type || 'custom',
        api_key,
        base_url,
        models: models || [],
        cost_per_1k_tokens: cost_per_1k_tokens || 0,
        max_tokens: max_tokens || 4000,
        is_active: is_active !== undefined ? is_active : true,
        created_by: created_by ?? null,
        updated_by: updated_by ?? null
      }])
      .select()
      .single();

    if (error) {
      console.error('Error creating LLM provider:', error);
      return Response.json({ 
        success: false, 
        error: error.message 
      }, { status: 500 });
    }

    console.log('✅ LLM Provider created successfully:', data);
    return Response.json({ 
      success: true, 
      data 
    });

  } catch (error: any) {
    console.error('Unexpected error in llm-providers API:', error);
    return Response.json({ 
      success: false, 
      error: error.message || 'Unknown error' 
    }, { status: 500 });
  }
}

// GET para listar provedores
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const organizationId = searchParams.get('organization_id');

    if (!organizationId) {
      return Response.json({ 
        success: false, 
        error: 'organization_id is required' 
      }, { status: 400 });
    }

    // Usar Service Client para contornar RLS
    const supabase = createServiceClient();
    
    // Buscar provedores
    const { data: providers, error } = await supabase
      .from('llm_providers')
      .select('*')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching LLM providers:', error);
      return Response.json({ 
        success: false, 
        error: error.message 
      }, { status: 500 });
    }

    return Response.json({ 
      success: true, 
      data: providers || [] 
    });

  } catch (error: any) {
    console.error('Unexpected error in llm-providers GET API:', error);
    return Response.json({ 
      success: false, 
      error: error.message || 'Unknown error' 
    }, { status: 500 });
  }
}

