// Store global para mensagens em memória (temporário)
// Usando uma variável global para persistir entre requisições
declare global {
  var __messageStore: any[] | undefined;
}

const getMessageStore = () => {
  if (!global.__messageStore) {
    global.__messageStore = [];
  }
  return global.__messageStore;
};

export function addMessageToStore(message: any) {
  const store = getMessageStore();
  // Upsert por external_id para evitar duplicação
  const idx = store.findIndex(m => m.external_id === message.external_id);
  if (idx >= 0) {
    // Preservar storage_path da mensagem existente se a nova não tem
    const existingMessage = store[idx];
    const existingStoragePath = existingMessage?.media_info?.storage_path;
    const existingPublicUrl = existingMessage?.media_info?.url;
    const existingBody = existingMessage?.body;
    const existingMessageType = existingMessage?.message_type;
    const existingContactName = existingMessage?.contact_name;
    const existingContactAvatarUrl = existingMessage?.contact_avatar_url;
    
    // Se a mensagem existente tem storage_path e a nova não tem, preservar
    if (existingStoragePath && message.media_info && !message.media_info.storage_path) {
      message.media_info = {
        ...existingMessage.media_info,
        ...message.media_info,
        storage_path: existingStoragePath,
        url: existingPublicUrl
      };
      console.log('✅ Preservando storage_path da mensagem existente');
      
      // Preservar body e message_type se a mensagem existente já tem os corretos
      // Apenas se ambos têm media_info (evitar sobrescrever mídia com texto simples)
      if (existingBody && existingMessageType && message.media_info) {
        // Verificar se o mimetype do storage_path corresponde ao body existente
        const storageMime = existingMessage?.media_info?.mimetype;
        if (storageMime) {
          // Corrigir body baseado no mimetype real
          if (storageMime.startsWith('video/') && message.body !== '[Vídeo]') {
            message.body = '[Vídeo]';
            message.message_type = 'video';
            console.log('🔧 Corrigindo body para [Vídeo] baseado no mimetype');
          } else if (storageMime.startsWith('audio/') && !message.body.includes('[Áudio]') && !message.body.includes('[Mensagem de voz]')) {
            message.body = '[Áudio]';
            message.message_type = existingMessageType;
            console.log('🔧 Corrigindo body para [Áudio] baseado no mimetype');
          } else if (storageMime.startsWith('image/') && message.body === '[Vídeo]') {
            message.body = '[Imagem]';
            message.message_type = 'image';
            console.log('🔧 Corrigindo body para [Imagem] baseado no mimetype');
          }
        }
      }
    } else if (existingStoragePath && !message.media_info) {
      // Se a nova mensagem não tem media_info mas a existente tem storage_path
      message.media_info = existingMessage.media_info;
      console.log('✅ Preservando media_info completo da mensagem existente');
    }
    
    // Preservar contact_name se a mensagem existente tem mas a nova não
    if (existingContactName && !message.contact_name) {
      message.contact_name = existingContactName;
    }
    
    // Preservar contact_avatar_url se a mensagem existente tem mas a nova não
    if (existingContactAvatarUrl && !message.contact_avatar_url) {
      message.contact_avatar_url = existingContactAvatarUrl;
    }
    
    // ✅ CRÍTICO: Preservar organization_id se a mensagem existente tem mas a nova não
    const existingOrganizationId = existingMessage?.organization_id;
    if (existingOrganizationId && !message.organization_id) {
      message.organization_id = existingOrganizationId;
    }

    const existingAgentId = existingMessage?.agent_id;
    if (existingAgentId && !message.agent_id) {
      message.agent_id = existingAgentId;
    }
    
    store[idx] = { ...existingMessage, ...message };
  } else {
    store.push(message);
  }
  // Manter apenas as últimas 100 mensagens
  if (store.length > 100) {
    store.splice(0, store.length - 100);
  }
  console.log('💾 Message added to store:', message.external_id, 'Total:', store.length);
}

export function getMessagesFromStore() {
  const store = getMessageStore();
  return [...store];
}

export function clearMessageStore() {
  const store = getMessageStore();
  store.length = 0;
}

export function clearTestMessages() {
  const store = getMessageStore();
  const filtered = store.filter(msg => 
    !msg.external_id?.includes('test-') && 
    !msg.external_id?.includes('debug-') &&
    !msg.external_id?.includes('simulation-')
  );
  store.length = 0;
  store.push(...filtered);
  console.log('🧹 Test messages cleared. Real messages:', store.length);
}

export function updateMessageReaction(targetExternalId: string, emoji?: string) {
  const store = getMessageStore();
  const idx = store.findIndex(m => m.external_id === targetExternalId);
  if (idx >= 0) {
    const prev = store[idx] || {};
    const prevMedia = (prev as any).media_info || {};
    store[idx] = { ...prev, media_info: { ...prevMedia, reaction: emoji } };
    console.log('💾 Reaction updated on store message:', targetExternalId, 'emoji:', emoji);
  } else {
    console.log('⚠️ Reaction target not found in store:', targetExternalId);
  }
}
