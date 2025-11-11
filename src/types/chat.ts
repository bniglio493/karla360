export type Channel = 'whatsapp' | 'instagram' | 'telegram' | 'email' | 'sms' | 'messenger';
export type MessageDirection = 'in' | 'out';

export type MessageInput = {
  contactId: string;   // ex: "contact-554899000858"
  content: string;     // texto digitado
  channel: Channel;    // ex: "whatsapp"
};

export type MessageRecord = {
  id: string;               // external_id ou tempId
  contactId: string;
  content: string;
  channel: Channel;
  direction: MessageDirection;
  createdAt: string;        // ISO
  status: 'sending' | 'sent' | 'error';
  temp?: boolean;           // marca mensagem otimista
};
