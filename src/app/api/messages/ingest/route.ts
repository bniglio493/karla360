export const runtime = "nodejs";
import { createServiceClient } from "@/lib/supabase/server";
import { eventBus } from "@/lib/eventBus";
import { addMessageToStore } from "@/lib/messageStore";
import { normalizePhone } from "@/lib/conversions/validator";

// Payload esperado do WS-Bot (não alterar QR):
// {
//   "external_id": "<id_unico_msg_wa>",
//   "contact_phone": "+3519...",
//   "contact_name": "Nome do Contato" (opcional),
//   "contact_avatar_url": "https://..." (opcional),
//   "direction": "in" | "out",
//   "body": "texto",
//   "channel": "whatsapp",
//   "message_type": "text|image|video|audio|document" (opcional),
//   "media_info": { ... } (opcional)
// }

export async function POST(req: Request) {
  console.log('📥 [INGEST] API chamada! Recebendo payload...');
  
  // ✅ Processar mensagens mesmo sem agente - o trigger vai criar lead em "Novos Leads Manual"
  const supabase = createServiceClient();
  
  try {
    const payload = await req.json();
    
    // ✅✅✅ FIX #1: Tentar obter organization_id do header ou query param primeiro
    // Isso permite que o webhook envie a organização correta
    const orgIdFromHeader = req.headers.get('x-organization-id');
    const url = new URL(req.url);
    const orgIdFromQuery = url.searchParams.get('organization_id');
    const orgIdFromPayload = payload?.organization_id ? String(payload.organization_id) : null;
    const agentIdFromPayload = payload?.agent_id ? String(payload.agent_id) : null;
    
    let organizationIdFromWebhook: string | null = null;
    if (orgIdFromHeader) {
      organizationIdFromWebhook = orgIdFromHeader;
      console.log('✅ [INGEST] Organization ID do header:', organizationIdFromWebhook);
    } else if (orgIdFromQuery) {
      organizationIdFromWebhook = orgIdFromQuery;
      console.log('✅ [INGEST] Organization ID do query param:', organizationIdFromWebhook);
    } else if (orgIdFromPayload) {
      organizationIdFromWebhook = orgIdFromPayload;
      console.log('✅ [INGEST] Organization ID do payload:', organizationIdFromWebhook);
    }
    console.log('📥 [INGEST] Payload recebido:', {
      hasExternalId: !!payload?.external_id,
      hasPhone: !!payload?.contact_phone,
      hasBody: !!payload?.body,
      direction: payload?.direction,
      channel: payload?.channel
    });

    const external_id = String(payload?.external_id || "");
    const contact_name = payload?.contact_name || null; // Nome do contato
    const contact_avatar_url = payload?.contact_avatar_url || null; // URL do avatar
    const direction   = payload?.direction === "out" ? "out" : "in";
    const body        = String(payload?.body ?? "");
    const channel     = String(payload?.channel || "whatsapp").toUpperCase(); // Normalizar para uppercase
    const message_type = payload?.message_type || null; // Tipo da mensagem (image, video, etc)
    const media_info = payload?.media_info || null; // Metadados da mídia
    const event_type = payload?.event_type || null; // Tipo de evento (reaction, etc)
    
    // ✅ Detectar tipo de canal e extrair identificador apropriado
    const isWhatsApp = channel === 'WHATSAPP' || channel === 'WHATSAPP_WEB';
    const isInstagram = channel === 'INSTAGRAM';
    const isMessenger = channel === 'MESSENGER';
    
    // ✅ Para WhatsApp: usar telefone (contact_phone)
    // ✅ Para Instagram/Messenger: usar username/@ (pode vir em contact_phone ou contact_email)
    let phone: string | null = null;
    let email: string | null = null;
    let username: string | null = null;
    
    if (isWhatsApp) {
      // WhatsApp: telefone é obrigatório
      phone = String(payload?.contact_phone || "").replace(/[^\d+]/g, "");
      email = payload?.contact_email || null;
    } else if (isInstagram || isMessenger) {
      // Instagram/Messenger: username/@ pode vir em contact_phone ou contact_email
      // Se não tiver @, adicionar
      const usernameRaw = payload?.contact_phone || payload?.contact_email || payload?.username || "";
      if (usernameRaw && !usernameRaw.includes('@')) {
        username = `@${usernameRaw.replace('@', '')}`;
        email = username; // Usar campo email para armazenar @username
      } else if (usernameRaw) {
        username = usernameRaw;
        email = username;
      }
      // Instagram/Messenger não tem telefone normalmente
      phone = null;
    } else {
      // Outros canais: tentar telefone ou email
      phone = String(payload?.contact_phone || "").replace(/[^\d+]/g, "") || null;
      email = payload?.contact_email || null;
    }

    // ✅ FILTRAR REAÇÕES: Reações não devem criar mensagens normais nem leads
    // Reações são apenas emojis em mensagens existentes
    if (message_type === 'reaction' || event_type === 'reaction') {
      console.log('⚠️ [INGEST] Reação ignorada (não cria mensagem nem lead):', {
        external_id,
        emoji: body,
        target_message: media_info?.target_external_id
      });
      return Response.json({ 
        ok: true, 
        message: "Reação processada (não cria mensagem nem lead)",
        skipped: true 
      }, { status: 200 });
    }

    // ✅ Validar campos obrigatórios baseado no canal
    if (!external_id || !body) {
      return Response.json({ ok: false, error: "Campos obrigatórios: external_id, body" }, { status: 400 });
    }
    
    // ✅ WhatsApp precisa de telefone, Instagram/Messenger precisa de username
    if (isWhatsApp && !phone) {
      return Response.json({ ok: false, error: "WhatsApp requer contact_phone" }, { status: 400 });
    }
    
    if ((isInstagram || isMessenger) && !email && !username) {
      return Response.json({ ok: false, error: `${channel} requer username/@ (contact_phone ou contact_email)` }, { status: 400 });
    }
    
    // Extrair URL da mídia se disponível
    const media_url = media_info?.url || media_info?.storage_path || null;
    const media_type_db = message_type || null;

    let contactId: string | null = null;
    
    // ✅ REGRA: CONTATO precisa ter NOME + EMAIL + TELEFONE (todos os três)
    // Se não tiver todos os três, criar contato básico mesmo assim (para o trigger funcionar)
    
    // ✅ Verificar se temos nome válido
    const hasValidName = contact_name && contact_name.trim() !== '';
    
    // ✅ Para WhatsApp: usar telefone como identificador
    // ✅ Para Instagram/Messenger: usar email (que contém @username) como identificador
    const identifier = isWhatsApp ? phone : (email || username);
    
    console.log('📋 [INGEST] Verificando dados para contato:', {
      channel,
      isWhatsApp,
      isInstagram,
      isMessenger,
      hasValidName,
      phone: phone ? phone.substring(0, 10) + '...' : null,
      email: email ? email.substring(0, 20) + '...' : null,
      username,
      identifier: identifier ? identifier.substring(0, 20) + '...' : null,
      name: contact_name?.substring(0, 20)
    });
    
    // ✅ CRÍTICO: Buscar contato existente PRIMEIRO para obter organization_id
    // Se o contato já existe, usar a organização do contato (mais confiável)
    let contactQuery = supabase
      .from("contacts")
      .select("id, name, phone, email, organization_id");
    
    if (isWhatsApp && phone) {
      contactQuery = contactQuery.eq("phone", phone);
    } else if ((isInstagram || isMessenger) && email) {
      contactQuery = contactQuery.eq("email", email);
    } else {
      // Fallback: tentar ambos
      contactQuery = contactQuery.or(`phone.eq.${phone || ''},email.eq.${email || ''}`);
    }
    
    const { data: contactFound, error: cErr } = await contactQuery
      .limit(1)
      .maybeSingle();

    if (cErr) {
      console.error('❌ [INGEST] Erro ao buscar contato:', cErr);
    }

    if (contactFound?.id && !contactId) {
      contactId = contactFound.id;
    }

    // ✅✅✅ FIX #1: Determinar organizationId com prioridade correta
    // Prioridade: Webhook (header/query) > Agente Ativo > Contato Existente > Primeira Org Ativa > Org Padrão
    let organizationId: string | null = organizationIdFromWebhook || null;
    let activeAgent: any = null;
    
    // 1. Se veio do webhook, usar diretamente (MAIS CONFIÁVEL)
    if (organizationId) {
      console.log('✅ [INGEST] Usando organization_id do webhook:', organizationId);
    } else {
      if (agentIdFromPayload) {
        try {
          const { data: specificAgent, error: specificAgentErr } = await supabase
            .from('ai_agent_channels')
            .select(`
              agent_id,
              channel_type,
              is_active,
              ai_agents!inner(
                id,
                name,
                organization_id,
                is_active
              )
            `)
            .eq('agent_id', agentIdFromPayload)
            .eq('channel_type', 'WHATSAPP_WEB' as any)
            .eq('is_active', true)
            .eq('ai_agents.is_active', true)
            .maybeSingle();

          if (!specificAgentErr && specificAgent && specificAgent.ai_agents) {
            activeAgent = specificAgent;
            organizationId = specificAgent.ai_agents.organization_id;
            console.log('✅ [INGEST] Agente do payload encontrado, usando organização do agente:', {
              agentId: specificAgent.agent_id,
              agentName: specificAgent.ai_agents.name,
              organizationId
            });
          } else {
            console.warn('⚠️ [INGEST] Agente informado no payload não encontrado ou inativo:', {
              agentIdFromPayload,
              error: specificAgentErr
            });
          }
        } catch (agentLookupErr: any) {
          console.warn('⚠️ [INGEST] Falha ao buscar agente informado no payload:', agentLookupErr);
        }
      }

      // 2. Buscar agente ativo (indica qual organização está recebendo mensagens)
      if (!activeAgent) {
        try {
          const { data: agentData, error: agentErr } = await supabase
            .from('ai_agent_channels')
            .select(`
              agent_id,
              channel_type,
              is_active,
              ai_agents!inner(
                id,
                name,
                organization_id,
                is_active
              )
            `)
            .eq('channel_type', 'WHATSAPP_WEB' as any)
            .eq('is_active', true)
            .eq('ai_agents.is_active', true)
            .limit(1)
            .maybeSingle();
          
          if (!agentErr && agentData && agentData.ai_agents) {
            activeAgent = agentData;
            organizationId = activeAgent.ai_agents.organization_id;
            console.log('✅ [INGEST] Agente ativo encontrado, usando organização do agente:', {
              agentId: activeAgent.agent_id,
              agentName: activeAgent.ai_agents.name,
              organizationId: organizationId
            });
          }
        } catch (agentErr: any) {
          console.warn('⚠️ [INGEST] Erro ao buscar agente (continuando sem agente):', agentErr);
        }
      }
      
      // 3. Se não encontrou agente, usar organização do contato existente (se encontrado)
      if (!organizationId && contactFound?.id) {
        contactId = contactFound.id;
        if (contactFound.organization_id) {
          organizationId = contactFound.organization_id;
          console.log('✅ [INGEST] Contato existente encontrado, usando organização do contato:', {
            contactId,
            organizationId
          });
        }
      } else if (contactFound?.id) {
        // Se já temos organizationId mas encontramos contato, usar o contato
        contactId = contactFound.id;
      }
      
      // 4. Se ainda não encontrou, buscar primeira organização ativa (melhor que usar sempre a padrão)
      if (!organizationId) {
        const { data: firstOrg } = await supabase
          .from('organizations')
          .select('id, name')
          .eq('is_active', true)
          .order('created_at', { ascending: true })
          .limit(1)
          .maybeSingle();
        
        if (firstOrg?.id) {
          organizationId = firstOrg.id;
          console.error('🚨 [INGEST] WARNING: Usando primeira org ativa do sistema!', {
            orgId: organizationId,
            orgName: firstOrg.name,
            warning: 'Se houver múltiplas orgs ativas, lead pode estar na org errada. Configure webhook para enviar organization_id.'
          });
        }
      }
      
      // 5. Fallback final: organização padrão
      if (!organizationId) {
        const { data: defaultOrg } = await supabase
          .from('organizations')
          .select('id')
          .eq('id', '00000000-0000-0000-0000-000000000001')
          .maybeSingle();
        
        if (defaultOrg) {
          organizationId = defaultOrg.id;
          console.error('🚨 [INGEST] CRITICAL: Usando organização padrão!', {
            orgId: organizationId,
            warning: 'Lead pode ficar invisível se usuário estiver em outra organização.'
          });
        } else {
          // Criar organização padrão se não existir
          const { data: newOrg } = await supabase
            .from('organizations')
            .insert({
              id: '00000000-0000-0000-0000-000000000001',
              name: 'Organização Padrão',
              slug: 'default',
              created_by: '00000000-0000-0000-0000-000000000004',
              updated_by: '00000000-0000-0000-0000-000000000004'
            })
            .select('id')
            .single();
          
          if (newOrg) {
            organizationId = newOrg.id;
            console.error('🚨 [INGEST] CRITICAL: Organização padrão criada!', {
              orgId: organizationId,
              warning: 'Lead pode ficar invisível se usuário estiver em outra organização.'
            });
          }
        }
      }
    }
    
    if (!organizationId) {
      console.error('❌ [INGEST] CRITICAL: Não foi possível obter organization_id!');
      return Response.json({ 
        ok: false, 
        error: "Erro: Não foi possível determinar organização" 
      }, { status: 500 });
    }
    
    console.log('🎯 [INGEST] Organization ID final determinado:', organizationId);

    if (contactFound?.id) {
      console.log('✅ [INGEST] Contato existente encontrado:', contactId);
      
      // ✅ Atualizar contato com dados novos se necessário
      const updateData: any = {};
      if (contact_name && contact_name !== contactFound.name) updateData.name = contact_name;
      if (contact_avatar_url) updateData.avatar_url = contact_avatar_url;
      
      // ✅ CRÍTICO: Atualizar phone/email baseado no canal
      if (isWhatsApp && phone && phone !== contactFound.phone) {
        updateData.phone = phone;
        console.log('✅ [INGEST] Atualizando phone do contato:', phone);
      }
      
      if ((isInstagram || isMessenger) && email && email !== contactFound.email) {
        updateData.email = email;
        console.log('✅ [INGEST] Atualizando email/@username do contato:', email);
      } else if (isWhatsApp && email && email !== contactFound.email) {
        updateData.email = email; // Email opcional para WhatsApp
      }
      
      // ✅ CRÍTICO: Se contato não tem phone E não tem email, adicionar os dados
      // Isso é necessário para o trigger criar LEAD
      if (!contactFound.phone && !contactFound.email) {
        if (isWhatsApp && phone) {
          updateData.phone = phone;
          console.log('✅ [INGEST] Contato sem phone, adicionando (necessário para criar LEAD):', phone);
        } else if ((isInstagram || isMessenger) && email) {
          updateData.email = email;
          console.log('✅ [INGEST] Contato sem email, adicionando @username (necessário para criar LEAD):', email);
        }
      } else if (!contactFound.phone && isWhatsApp && phone) {
        // Se contato tem email mas não tem phone (WhatsApp), adicionar phone
        updateData.phone = phone;
        console.log('✅ [INGEST] Contato tem email mas não tem phone, adicionando phone (WhatsApp):', phone);
      } else if (!contactFound.email && (isInstagram || isMessenger) && email) {
        // Se contato tem phone mas não tem email (Instagram/Messenger), adicionar email
        updateData.email = email;
        console.log('✅ [INGEST] Contato tem phone mas não tem email, adicionando @username (Instagram/Messenger):', email);
      }
      
      // ✅ Se contato agora tem nome + email + telefone, ele é um CONTATO completo
      const willHaveAllData = (contactFound.name || contact_name) && 
                              (contactFound.phone || updateData.phone || phone) && 
                              (contactFound.email || updateData.email || email);
      
      if (willHaveAllData) {
        console.log('✅ [INGEST] Contato terá todos os dados (nome + email + telefone) = CONTATO COMPLETO');
      }
      
      // ✅ Atualizar organization_id se necessário
      if (!contactFound.organization_id || contactFound.organization_id !== organizationId) {
        updateData.organization_id = organizationId;
        console.log('✅ [INGEST] Atualizando organization_id do contato:', organizationId);
      }
      
      if (Object.keys(updateData).length > 0) {
        console.log('📝 [INGEST] Atualizando contato com:', updateData);
        const { error: updateErr } = await supabase
          .from("contacts")
          .update(updateData)
          .eq("id", contactId);
        
        if (updateErr) {
          console.warn('⚠️ [INGEST] Erro ao atualizar contato:', updateErr);
        } else {
          console.log('✅ [INGEST] Contato atualizado com sucesso');
        }
      }
    } else {
      // ✅ SEMPRE criar contato básico (mesmo sem nome/email completo)
      // O trigger precisa de contact_id para funcionar
      console.log('✅ [INGEST] Criando contato básico (para trigger criar lead)');
      
      let systemUserIdForContact = '00000000-0000-0000-0000-000000000004'
      const { data: systemUserForContact } = await supabase
        .from('users')
        .select('id')
        .eq('id', systemUserIdForContact)
        .maybeSingle()

      if (!systemUserForContact) {
        const { data: anyUserForContact } = await supabase
          .from('users')
          .select('id')
          .limit(1)
          .maybeSingle()
        if (anyUserForContact) {
          systemUserIdForContact = anyUserForContact.id
        }
      }

      // ✅ REGRA: LEAD = Nome + (email OU telefone)
      // ✅ REGRA: CONTATO = Nome + email + telefone (todos os 3)
      // ✅ Criar contato mínimo com phone OU email para o trigger criar LEAD
      
      const contactData: any = {
        name: contact_name || (isWhatsApp ? `WhatsApp ${phone}` : (username || email || `Contato ${channel}`)),
        avatar_url: contact_avatar_url || null,
        organization_id: organizationId,
        created_by: systemUserIdForContact,
        updated_by: systemUserIdForContact
      };
      
      // ✅ WhatsApp: sempre ter telefone (obrigatório para criar LEAD)
      if (isWhatsApp) {
        if (!phone) {
          console.error('❌ [INGEST] WhatsApp sem telefone! Não pode criar contato nem lead.');
          return Response.json({ 
            ok: false, 
            error: "WhatsApp requer telefone para criar lead" 
          }, { status: 400 });
        }
        contactData.phone = phone;
        contactData.email = email || null; // Email opcional
        // ✅ Se tiver nome + email + telefone, é CONTATO completo
        // ✅ Se tiver nome + telefone, é LEAD (já ok)
      }
      
      // ✅ Instagram/Messenger: sempre ter email/@username (obrigatório para criar LEAD)
      if (isInstagram || isMessenger) {
        if (!email && !username) {
          console.error('❌ [INGEST] Instagram/Messenger sem username! Não pode criar contato nem lead.');
          return Response.json({ 
            ok: false, 
            error: `${channel} requer username/@ para criar lead` 
          }, { status: 400 });
        }
        contactData.email = email || username; // Campo email armazena @username
        contactData.phone = null; // Instagram/Messenger não tem telefone normalmente
        // ✅ Se depois conseguir telefone também, aí vira CONTATO completo
      }
      
      // ✅ VALIDAÇÃO CRÍTICA: Contato DEVE ter phone OU email para trigger criar LEAD
      if (!contactData.phone && !contactData.email) {
        console.error('❌ [INGEST] Contato sem phone E sem email! Trigger não vai criar lead.');
        return Response.json({ 
          ok: false, 
          error: "Contato precisa ter telefone (WhatsApp) ou email/username (Instagram/Messenger) para criar lead" 
        }, { status: 400 });
      }
      
      console.log('✅ [INGEST] Criando contato MÍNIMO (para trigger criar LEAD):', {
        channel,
        name: contactData.name,
        phone: contactData.phone || 'N/A',
        email: contactData.email || 'N/A',
        temPhone: !!contactData.phone,
        temEmail: !!contactData.email,
        temIdentifier: !!(contactData.phone || contactData.email),
        isContatoCompleto: !!(contactData.name && contactData.phone && contactData.email)
      });
      
      const { data: cIns, error: cInsErr } = await supabase
        .from("contacts")
        .insert(contactData)
        .select("id")
        .single();
      
      if (cInsErr) {
        console.error('❌ [INGEST] Erro ao criar contato básico:', cInsErr);
        // Se não conseguir criar contato, não pode inserir mensagem (contact_id é NOT NULL)
        return Response.json({ 
          ok: false, 
          error: "Erro ao criar contato: " + (cInsErr.message || String(cInsErr)) 
        }, { status: 500 });
      } else {
        contactId = cIns.id;
        console.log('✅ [INGEST] Contato básico criado:', contactId);
      }
    }

    // 2) Buscar ou criar usuário sistema para created_by/updated_by
    console.log('🔍 [INGEST] Buscando user_id válido...')
    let systemUserId = '00000000-0000-0000-0000-000000000004'
    try {
      const { data: systemUser } = await supabase
        .from('users')
        .select('id')
        .eq('id', systemUserId)
        .maybeSingle()

      if (!systemUser) {
        console.log('⚠️ [INGEST] Usuário sistema não encontrado, buscando qualquer usuário...')
        // Tentar pegar qualquer usuário válido
        const { data: anyUser } = await supabase
          .from('users')
          .select('id')
          .limit(1)
          .maybeSingle()
        
        if (anyUser) {
          systemUserId = anyUser.id
          console.log('✅ [INGEST] Usando user_id existente:', systemUserId)
        } else {
          console.log('⚠️ [INGEST] Nenhum usuário encontrado, tentando criar usuário sistema...')
          // Criar usuário sistema
          const { data: newUser, error: userErr } = await supabase
            .from('users')
            .insert({
              id: systemUserId,
              email: 'system@fokus360.com',
              full_name: 'Sistema',
              is_active: true
            })
            .select('id')
            .single()
          
          if (userErr) {
            console.error('❌ [INGEST] Erro ao criar usuário sistema:', userErr)
            // Continuar mesmo assim - pode ser que o erro seja silenciado
          } else if (newUser) {
            systemUserId = newUser.id
            console.log('✅ [INGEST] Usuário sistema criado:', systemUserId)
          }
        }
      } else {
        console.log('✅ [INGEST] Usuário sistema encontrado:', systemUserId)
      }
    } catch (userErr: any) {
      console.error('❌ [INGEST] Erro ao buscar/criar usuário:', userErr)
      // Continuar com o ID padrão
    }
    console.log('✅ [INGEST] User_id final para usar:', systemUserId)

    // 3) Insere mensagem (ajuste colunas se necessário)
    // ⚠️ IMPORTANTE: channel deve ser um valor do ENUM message_channel
    // Valores válidos: 'WHATSAPP', 'INSTAGRAM', 'MESSENGER', 'EMAIL', 'SMS'
    // ✅ Inserir mensagem (mesmo sem contato, se necessário)
    // O trigger vai criar o lead automaticamente se tiver telefone OU email
    // ✅ NOTA: Não incluímos 'status' porque a coluna tem DEFAULT 'SENT'::message_status
    // Isso evita conflitos de tipo entre message_status e conversation_status
    const insertData: any = {
      contact_id: contactId, // ✅ OBRIGATÓRIO (NOT NULL) - sempre criamos contato básico
      external_id,
      channel: channel as any, // ✅ Usar channel detectado (WHATSAPP, INSTAGRAM, MESSENGER, etc)
      direction: direction === 'in' ? 'INBOUND' : 'OUTBOUND',
      content: body,
      thread_id: isWhatsApp ? phone : (email || username || identifier || external_id), // WhatsApp usa phone, outros usam email/username
      organization_id: organizationId,
      created_by: systemUserId,
      updated_by: systemUserId
      // status não é incluído - usa DEFAULT 'SENT'::message_status do banco
    };
    
    // ✅ Se houver agent_id da mensagem, adicionar
    const resolvedAgentId = agentIdFromPayload || activeAgent?.agent_id || null;
    if (resolvedAgentId) {
      insertData.agent_id = resolvedAgentId;
    }
    
    // Adicionar campos de mídia se disponíveis
    if (media_url) {
      insertData.media_url = media_url;
    }
    if (media_type_db) {
      insertData.media_type = media_type_db;
    }

    // Log ANTES de inserir
    console.log('📨 [INGEST] Inserindo mensagem:', {
      direction: insertData.direction,
      channel: insertData.channel,
      contactId,
      organizationId,
      agentId: insertData.agent_id || null,
      hasPhone: !!phone,
      phoneLength: phone?.length || 0
    });

    console.log('📨 [INGEST] Tentando inserir mensagem no banco...', {
      contactId,
      direction: insertData.direction,
      channel: insertData.channel,
      hasAgentId: !!insertData.agent_id
    })

    // ✅ CRÍTICO: Usar APENAS RPC insert_message_safe
    // O Supabase client pode estar tentando adicionar status automaticamente
    // A função RPC evita completamente esse problema
    let insertedMessage: any = null;
    let mErr: any = null;
    
    console.log('📨 [INGEST] Inserindo mensagem via RPC insert_message_safe (único método)...');
    console.log('📨 [INGEST] Dados para RPC:', {
      contact_id: insertData.contact_id,
      external_id: insertData.external_id || '',
      channel: insertData.channel,
      direction: insertData.direction,
      content_length: insertData.content?.length || 0,
      thread_id: insertData.thread_id || '',
      organization_id: insertData.organization_id,
      has_agent_id: !!insertData.agent_id
    });
    
    try {
      // ✅ Garantir que todos os campos estão definidos
      const rpcParams = {
        p_contact_id: String(insertData.contact_id),
        p_external_id: String(insertData.external_id || ''),
        p_channel: insertData.channel,
        p_direction: insertData.direction,
        p_content: String(insertData.content || ''),
        p_thread_id: String(insertData.thread_id || ''),
        p_organization_id: String(insertData.organization_id),
        p_created_by: String(insertData.created_by),
        p_updated_by: String(insertData.updated_by),
        ...(insertData.agent_id ? { p_agent_id: String(insertData.agent_id) } : { p_agent_id: null })
      };
      
    console.log('📨 [INGEST] Chamando RPC com params:', { ...rpcParams, p_content: `${rpcParams.p_content.substring(0, 50)}...` });

      const rpcResult = await supabase.rpc('insert_message_safe', rpcParams);
      
      if (rpcResult.error) {
        console.error('❌ [INGEST] Erro no RPC insert_message_safe:', {
          code: rpcResult.error.code,
          message: rpcResult.error.message,
          details: rpcResult.error.details,
          hint: rpcResult.error.hint
        });
        mErr = rpcResult.error;
      } else {
        // RPC retorna array de resultados
        console.log('📨 [INGEST] RPC retornou:', {
          hasData: !!rpcResult.data,
          isArray: Array.isArray(rpcResult.data),
          length: Array.isArray(rpcResult.data) ? rpcResult.data.length : 0,
          data: rpcResult.data
        });
        
        if (rpcResult.data && Array.isArray(rpcResult.data) && rpcResult.data.length > 0) {
          const data = rpcResult.data[0];
          
          if (data && data.id) {
            insertedMessage = data;
            // ✅ GARANTIR que organization_id está presente (RPC agora retorna)
            if (!insertedMessage.organization_id) {
              insertedMessage.organization_id = organizationId;
            }
            mErr = null;
            console.log('✅ [INGEST] Mensagem inserida com sucesso via RPC!');
            console.log('✅ [INGEST] Mensagem ID:', insertedMessage.id);
            console.log('✅ [INGEST] Direction:', insertedMessage.direction);
            console.log('✅ [INGEST] Channel:', insertedMessage.channel);
            console.log('✅ [INGEST] Contact ID:', insertedMessage.contact_id);
            console.log('✅ [INGEST] Organization ID:', insertedMessage.organization_id || organizationId);
            console.log('✅ [INGEST] Trigger deve criar LEAD automaticamente...');
          } else {
            mErr = { message: 'RPC retornou dados sem ID', data: rpcResult.data };
            console.error('❌ [INGEST] RPC retornou dados sem ID:', rpcResult.data);
          }
        } else {
          // Array vazio pode significar que a função executou mas não retornou
          // Pode ser que o INSERT funcionou mas o RETURN QUERY não retornou
          // Vamos verificar se a mensagem foi inserida mesmo assim
          console.warn('⚠️ [INGEST] RPC retornou array vazio, verificando se mensagem foi inserida...');
          
          // Tentar buscar a mensagem mais recente com esse external_id
          if (rpcParams.p_external_id) {
            const { data: checkData, error: checkErr } = await supabase
              .from('messages')
              .select('id, direction, channel, contact_id, organization_id')
              .eq('external_id', rpcParams.p_external_id)
              .order('created_at', { ascending: false })
              .limit(1)
              .single();
            
            if (checkData && !checkErr) {
              insertedMessage = checkData;
              // ✅ GARANTIR que organization_id está presente
              if (!insertedMessage.organization_id) {
                insertedMessage.organization_id = organizationId;
              }
              mErr = null;
              console.log('✅ [INGEST] Mensagem encontrada no banco (RPC retornou vazio mas inseriu):', insertedMessage.id);
              console.log('✅ [INGEST] Organization ID:', insertedMessage.organization_id || organizationId);
            } else {
              mErr = { message: 'RPC retornou vazio e mensagem não encontrada no banco', checkError: checkErr };
              console.error('❌ [INGEST] Mensagem não encontrada no banco:', checkErr);
            }
          } else {
            mErr = { message: 'RPC retornou array vazio e não há external_id para verificar' };
            console.error('❌ [INGEST] RPC retornou array vazio');
          }
        }
      }
    } catch (rpcError: any) {
      console.error('❌ [INGEST] Erro ao chamar RPC:', rpcError);
      mErr = rpcError;
    }

    if (mErr) {
      console.error('❌ [INGEST] Erro ao inserir mensagem:', {
        code: mErr.code,
        message: mErr.message,
        details: mErr.details,
        hint: mErr.hint,
        insertData: {
          contact_id: insertData.contact_id,
          direction: insertData.direction,
          channel: insertData.channel,
          organization_id: insertData.organization_id,
          created_by: insertData.created_by
        }
      });
      throw mErr;
    }

    // Log APÓS inserir
    console.log('✅ [INGEST] Mensagem inserida com sucesso:', {
      messageId: insertedMessage?.id,
      direction: insertedMessage?.direction,
      channel: insertedMessage?.channel,
      contactId: insertedMessage?.contact_id,
      organizationId,
      agentId: activeAgent?.agent_id || null,
      isInbound: insertedMessage?.direction === 'INBOUND',
      hasInsertedMessage: !!insertedMessage,
      insertedMessageKeys: insertedMessage ? Object.keys(insertedMessage) : []
    });
    
    // ✅ CRÍTICO: Verificar se insertedMessage tem organization_id
    // Se o RPC não retornou, usar o organizationId que passamos
    if (insertedMessage && !insertedMessage.organization_id) {
      console.warn('⚠️ [INGEST] Mensagem inserida SEM organization_id no retorno do RPC! Usando organizationId passado como parâmetro.');
      insertedMessage.organization_id = organizationId;
    }
    
    // ✅ GARANTIR que insertedMessage tem organization_id (usar o que passamos se RPC não retornou)
    if (insertedMessage) {
      insertedMessage.organization_id = insertedMessage.organization_id || organizationId;
    }
    
    // ✅✅✅ SOLUÇÃO 100% DEFINITIVA: CRIAR LEAD IMEDIATAMENTE (NÃO ESPERAR TRIGGER)
    // O trigger continua como backup, mas garantimos que o lead seja criado AGORA
    if (insertedMessage?.direction === 'INBOUND' && insertedMessage?.contact_id && organizationId) {
      try {
        // Buscar dados do contato
        const { data: contactData, error: contactCheckErr } = await supabase
          .from('contacts')
          .select('id, name, phone, email, organization_id')
          .eq('id', insertedMessage.contact_id)
          .single();
        
        if (contactCheckErr) {
          console.error('❌ [INGEST] Erro ao buscar contato para criar lead:', contactCheckErr);
        } else if (contactData && (contactData.phone || contactData.email || contactData.name)) {
          // Verificar se lead já existe (evitar duplicado)
          const orFilters: string[] = [];

          if (contactId) {
            orFilters.push(`contact_id.eq.${contactId}`);
          }

          if (contactData.phone) {
            const rawPhone = contactData.phone.trim();
            const normalized = normalizePhone(rawPhone);
            const phoneCandidates = Array.from(
              new Set(
                [rawPhone, normalized]
                  .filter((value): value is string => Boolean(value))
                  .map(value => value.replace(/,/g, ''))
              )
            );
            phoneCandidates.forEach(phoneValue => {
              orFilters.push(`phone_whatsapp.eq.${phoneValue}`);
            });
          }

          if (contactData.email) {
            const sanitizedEmail = contactData.email.trim().toLowerCase().replace(/,/g, '');
            if (sanitizedEmail) {
              orFilters.push(`email.ilike.${sanitizedEmail}`);
            }
          }

          if (contactData.name) {
            const sanitizedName = contactData.name.trim();
            if (sanitizedName) {
              const nameFilter = sanitizedName.replace(/[,]/g, ' ');
              orFilters.push(`full_name.ilike.*${nameFilter}*`);
            }
          }

          const orConditions = orFilters.join(',');
          let existingLead: any = null;
          let existingLeadError: any = null;

          if (orConditions) {
            const existingLeadResult = await supabase
              .from('leads')
              .select('id, full_name, pipeline_stage')
              .eq('organization_id', organizationId)
              .or(orConditions)
              .maybeSingle();

            existingLead = existingLeadResult.data;
            existingLeadError = existingLeadResult.error;
          } else {
            console.warn('⚠️ [INGEST] Nenhum critério válido para verificar lead existente.');
          }

          if (existingLeadError) {
            console.error('⚠️ [INGEST] Erro ao verificar lead existente:', existingLeadError);
          }

          if (existingLead) {
            console.log('ℹ️ [INGEST] Lead já existe, não criando duplicado:', {
              leadId: existingLead.id,
              name: existingLead.full_name,
              stage: existingLead.pipeline_stage
            });
          } else {
            // ✅ CRIAR LEAD DIRETAMENTE (SOLUÇÃO DEFINITIVA)
            const leadSource = insertedMessage.channel === 'WHATSAPP' || insertedMessage.channel === 'WHATSAPP_WEB' 
              ? 'whatsapp' 
              : insertedMessage.channel === 'INSTAGRAM' 
                ? 'instagram'
                : insertedMessage.channel === 'MESSENGER'
                  ? 'messenger'
                  : 'inbox';
            
            const { data: newLead, error: leadError } = await supabase
              .from('leads')
              .insert({
                organization_id: organizationId, // ✅ SEMPRE usar organization_id determinado
                contact_id: contactId,
                source: 'DIRECT',
                lead_source: leadSource,
                pipeline_stage: 'new', // ✅ SEMPRE 'new' (Novos Leads Manual)
                phone_whatsapp: contactData.phone,
                email: contactData.email,
                full_name: contactData.name,
                created_by: systemUserId,
                updated_by: systemUserId,
                status: 'NEW'
              })
              .select('id, full_name, phone_whatsapp, email, pipeline_stage, organization_id')
              .single();
            
            if (leadError) {
              // Se erro for "duplicate key" ou "unique constraint", lead já existe (trigger pode ter criado)
              if (leadError.code === '23505' || leadError.message?.includes('duplicate') || leadError.message?.includes('unique')) {
                console.log('ℹ️ [INGEST] Lead já existe (provavelmente criado pelo trigger):', leadError.message);
              } else {
                console.error('❌ [INGEST] Erro ao criar lead diretamente:', {
                  code: leadError.code,
                  message: leadError.message,
                  details: leadError.details,
                  hint: leadError.hint
                });
              }
            } else if (newLead) {
              console.log('✅✅✅ [INGEST] Lead criado DIRETAMENTE com sucesso!', {
                leadId: newLead.id,
                name: newLead.full_name,
                phone: newLead.phone_whatsapp || 'NULL',
                email: newLead.email || 'NULL',
                stage: newLead.pipeline_stage,
                organizationId: newLead.organization_id
              });
            }
          }
        } else if (contactData && !contactData.phone && !contactData.email) {
          console.error('❌ [INGEST] Contato sem phone E sem email! Não é possível criar lead.');
        }
      } catch (leadCreationError: any) {
        console.error('❌ [INGEST] Exception ao criar lead diretamente:', leadCreationError);
        // Não falhar a requisição - mensagem já foi inserida
      }

      // ✅ Fallback legado: garantir que exista lead para o contato (comportamento antigo)
      try {
        const { data: existingLeadForContact, error: existingLeadForContactError } = await supabase
          .from('leads')
          .select('id')
          .eq('contact_id', contactId)
          .eq('organization_id', organizationId)
          .maybeSingle();

        if (existingLeadForContactError) {
          console.warn('⚠️ [INGEST] Fallback lead check falhou:', existingLeadForContactError);
        } else if (!existingLeadForContact) {
          const fallbackName =
            contactData?.name ||
            contact_name ||
            (isWhatsApp && phone ? `WhatsApp ${phone}` : `Lead ${channel}`);

          const fallbackPhone = contactData?.phone || phone || null;
          const fallbackEmail = contactData?.email || email || null;

          const fallbackPayload = {
            organization_id: organizationId,
            contact_id: contactId,
            source: 'DIRECT',
            status: 'NEW',
            pipeline_stage: 'new',
            lead_source: 'whatsapp',
            full_name: fallbackName,
            phone_whatsapp: fallbackPhone,
            email: fallbackEmail,
            created_by: systemUserId,
            updated_by: systemUserId
          };

          const { error: fallbackLeadError } = await supabase
            .from('leads')
            .insert(fallbackPayload);

          if (fallbackLeadError) {
            if (
              fallbackLeadError.code === '23505' ||
              fallbackLeadError.message?.toLowerCase().includes('duplicate') ||
              fallbackLeadError.message?.toLowerCase().includes('unique')
            ) {
              console.log('ℹ️ [INGEST] Fallback detectou lead duplicado, mantendo existente.');
            } else {
              console.error('❌ [INGEST] Fallback falhou ao criar lead:', {
                message: fallbackLeadError.message,
                details: fallbackLeadError.details,
                hint: fallbackLeadError.hint
              });
            }
          } else {
            console.log('✅ [INGEST] Fallback recriou lead automaticamente (legado preservado).');
          }
        }
      } catch (fallbackErr) {
        console.error('❌ [INGEST] Erro inesperado no fallback de lead:', fallbackErr);
      }
    } else {
      if (insertedMessage?.direction !== 'INBOUND') {
        console.log('ℹ️ [INGEST] Mensagem não é INBOUND, não criando lead. Direction:', insertedMessage?.direction);
      }
      if (!insertedMessage?.contact_id) {
        console.warn('⚠️ [INGEST] Mensagem sem contact_id, não é possível criar lead.');
      }
      if (!organizationId) {
        console.error('❌ [INGEST] CRITICAL: organizationId não determinado! Lead não será criado.');
      }
    }

    // ✅ CRÍTICO: Notificar inbox via eventBus após inserir mensagem
    // Isso garante que a mensagem apareça no inbox em tempo real
    if (insertedMessage?.id) {
      try {
        // Buscar dados do contato para o broadcast
        const { data: contactForBroadcast } = await supabase
          .from('contacts')
          .select('name, phone, email, avatar_url, organization_id')
          .eq('id', insertedMessage.contact_id)
          .maybeSingle();
        
        // ✅ CRÍTICO: Usar organization_id determinado (não do contato, pois pode estar desatualizado)
        // O organizationId já foi determinado corretamente (agente > contato > padrão)
        const finalOrgId = organizationId;
        
        // Preparar payload para broadcast usando variáveis do escopo
        const broadcastPayload = {
          external_id: insertData.external_id || insertedMessage.id,
          contact_phone: phone || contactForBroadcast?.phone || insertData.thread_id || '',
          contact_name: contact_name || contactForBroadcast?.name || undefined,
          contact_avatar_url: contact_avatar_url || contactForBroadcast?.avatar_url || undefined,
          direction: insertedMessage.direction === 'INBOUND' ? 'in' : 'out',
          body: insertData.content || body || '',
          channel: insertedMessage.channel?.toLowerCase() || channel?.toLowerCase() || 'whatsapp',
          created_at: new Date().toISOString(),
          message_type: message_type || 'text',
          media_info: media_info || null,
          event_type: 'message',
          organization_id: finalOrgId // ✅ Usar organization_id determinado
        };
        
        console.log('📡 [INGEST] Preparando broadcast:', {
          external_id: broadcastPayload.external_id,
          contact_phone: broadcastPayload.contact_phone?.substring(0, 10) + '...',
          direction: broadcastPayload.direction,
          organization_id: finalOrgId,
          messageId: insertedMessage.id,
          hasPhone: !!broadcastPayload.contact_phone,
          hasBody: !!broadcastPayload.body
        });
        
        // ✅ Adicionar ao messageStore
        addMessageToStore(broadcastPayload);
        console.log('✅ [INGEST] Mensagem adicionada ao messageStore');
        
        // ✅ Emitir evento para SSE via eventBus
        eventBus.emit("inbox:newMessage", broadcastPayload);
        console.log('✅ [INGEST] Evento emitido via eventBus');
        
        console.log('📡 [INGEST] Mensagem notificada ao inbox via eventBus:', {
          external_id: broadcastPayload.external_id,
          contact_phone: broadcastPayload.contact_phone?.substring(0, 10) + '...',
          direction: broadcastPayload.direction,
          organization_id: finalOrgId,
          messageId: insertedMessage.id
        });
      } catch (broadcastErr) {
        console.error('❌ [INGEST] Erro ao notificar inbox:', broadcastErr);
      }
    } else {
      console.error('❌ [INGEST] Mensagem NÃO foi inserida! insertedMessage?.id:', insertedMessage?.id);
      console.error('❌ [INGEST] insertedMessage completo:', insertedMessage);
    }

    return Response.json({ 
      ok: true, 
      messageId: insertedMessage?.id,
      contactId,
      organizationId 
    }, { status: 200 });
  } catch (e: any) {
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
