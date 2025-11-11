import { useEffect, useRef, useState } from "react";

export type InboxMsg = {
  external_id: string;
  contact_phone: string;
  contact_name?: string;
  contact_avatar_url?: string;
  direction: "in" | "out";
  body: string;
  channel: string;
  created_at: string;
  message_type?: string;
  media_info?: any;
};

export function useInboxRealtime() {
  const [messages, setMessages] = useState<InboxMsg[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const esRef = useRef<EventSource | null>(null);

  // Função para carregar contact_names do localStorage
  const loadContactNames = () => {
    try {
      const stored = localStorage.getItem('contact_names');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  };

  // Função para carregar contact_avatars do localStorage
  const loadContactAvatars = () => {
    try {
      const stored = localStorage.getItem('contact_avatars');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  };

  // Função para salvar contact_name no localStorage
  const saveContactName = (phone: string, name: string) => {
    try {
      const stored = loadContactNames();
      stored[phone] = name;
      localStorage.setItem('contact_names', JSON.stringify(stored));
    } catch {
      // Ignora erro de localStorage
    }
  };

  // Função para salvar contact_avatar no localStorage
  const saveContactAvatar = (phone: string, avatarUrl: string) => {
    try {
      const stored = loadContactAvatars();
      stored[phone] = avatarUrl;
      localStorage.setItem('contact_avatars', JSON.stringify(stored));
    } catch {
      // Ignora erro de localStorage
    }
  };

  // carrega histórico inicial
  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/inbox/list", { cache: "no-store" });
        const data = await r.json();
        if (data?.ok && Array.isArray(data.data)) {
          // Carregar contact_names e avatares do localStorage e aplicar
          const contactNames = loadContactNames();
          const contactAvatars = loadContactAvatars();
          const enrichedMessages = data.data.map((msg: any) => ({
            ...msg,
            contact_name: msg.contact_name || contactNames[msg.contact_phone] || undefined,
            contact_avatar_url: msg.contact_avatar_url || contactAvatars[msg.contact_phone] || undefined
          }));
          
          setMessages(enrichedMessages);
        }
      } catch (e) {
        console.error('Erro ao carregar mensagens iniciais:', e);
      }
    })();
  }, []);

  // assina SSE
  useEffect(() => {
    let reconnectTimeout: NodeJS.Timeout;
    let isMounted = true;

    const connectSSE = () => {
      if (!isMounted) return;
      
      const es = new EventSource("/api/inbox/stream");
      esRef.current = es;

      es.onopen = () => {
        if (!isMounted) return;
        setIsConnected(true);
      };

      es.onmessage = (e) => {
        if (!isMounted) return;
        
        try {
          const msg = JSON.parse(e.data);
          
          if (msg?.type === "reaction" && msg?.payload?.target_external_id) {
            // Atualizar reação na mensagem alvo sem criar nova entrada
            const targetId = msg.payload.target_external_id as string;
            const emoji = msg.payload.media_info?.emoji as string | undefined;
            setMessages(prev => prev.map(m => (
              (m.external_id === targetId)
                ? ({ ...m, media_info: { ...(m as any).media_info, reaction: emoji } })
                : m
            )));
          } else if (msg?.type === "message" && msg?.payload) {
            // Enriquecimento heurístico para mídia vinda sem media_info
            const p = { ...msg.payload } as any;
            const bodyStr = (p.body || '').toString();
            const looksLikeImage = bodyStr.includes('[Imagem]') || p.message_type === 'image';
            const isUnsupportedMessage = bodyStr.includes('Mensagem não suportada') || bodyStr.includes('messageContextInfo');
            
            // tenta encontrar metadados em chaves alternativas
            const altMediaInfo = p.media_info || p.mediaInfo || p.media || p.message?.media_info || {};
            const candidateThumb = altMediaInfo.thumbnail || p.thumbnail || p.thumb || p.preview || p.image?.thumbnail;
            const candidateUrl = altMediaInfo.url || p.url || p.media_url || p.image?.url;
            
            // Se tem metadados de mídia OU é mensagem não suportada mas tem thumbnail/url, trata como imagem
            const hasMediaData = candidateThumb || candidateUrl || Object.keys(altMediaInfo).length > 0;
            if ((looksLikeImage || (isUnsupportedMessage && hasMediaData)) && hasMediaData) {
              p.message_type = 'image';
              p.body = '[Imagem]';
              p.media_info = {
                ...(altMediaInfo || {}),
                thumbnail: candidateThumb || altMediaInfo.thumbnail,
                url: candidateUrl || altMediaInfo.url,
              };
            }
            // Salvar contact_name e avatar no localStorage se presente
            if (p.contact_name && p.contact_phone) {
              saveContactName(p.contact_phone, p.contact_name);
            }
            if (p.contact_avatar_url && p.contact_phone) {
              saveContactAvatar(p.contact_phone, p.contact_avatar_url);
            }
            
            setMessages(prev => {
              const exists = prev.some(m => m.external_id === p.external_id);
              const base = exists ? prev.map(m => m.external_id === p.external_id ? { ...m, ...p } : m) : [p, ...prev];
              return base.slice(0, 200);
            });
          }
        } catch (e) {
          console.error('Erro ao parsear mensagem SSE:', e);
        }
      };

      es.onerror = (e) => {
        if (!isMounted) return;
        
        setIsConnected(false);
        try { es.close(); } catch {}
        
        // reconecta automático após 2s
        reconnectTimeout = setTimeout(() => {
          if (isMounted) {
            connectSSE();
          }
        }, 2000);
      };
    };

    connectSSE();

    return () => {
      isMounted = false;
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      try { esRef.current?.close(); } catch {}
    };
  }, []);

  return { messages, setMessages, isConnected };
}
