import { EventEmitter } from "events";

class Bus extends EventEmitter {}

// Garantir que é singleton global
declare global {
  var __eventBus: Bus | undefined;
}

if (!global.__eventBus) {
  global.__eventBus = new Bus();
}

export const eventBus = global.__eventBus;

// Evitar MaxListenersExceededWarning em ambientes de dev com HMR
try {
  eventBus.setMaxListeners?.(100);
} catch {}

// ✅ REMOVIDO: Todos os logs do EventBus para melhorar performance
// Logs removidos completamente para evitar sobrecarga
export default eventBus;

// Convenção de eventos:
// "inbox:newMessage" -> payload: NormalizedMessage
export type NormalizedMessage = {
  external_id: string;
  contact_phone: string;
  contact_name?: string;
  contact_avatar_url?: string;
  direction: "in" | "out";
  body: string;
  channel: "whatsapp" | string;
  created_at: string; // ISO
  message_type?: string;
  media_info?: any;
  // Extensões para reações e replies
  event_type?: 'message' | 'reaction';
  target_external_id?: string; // para reactions
  quoted_external_id?: string; // para replies
  agent_id?: string;
  organization_id?: string;
};

