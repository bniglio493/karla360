import { addMessageToStore, getMessagesFromStore } from "@/lib/messageStore";

export const runtime = "nodejs";

export async function GET() {
  try {
    // Adicionar uma mensagem de teste ao store
    const testMessage = {
      external_id: `test-${Date.now()}`,
      contact_phone: "554899000858",
      direction: "out",
      body: "Mensagem de teste do store",
      channel: "whatsapp",
      created_at: new Date().toISOString(),
      message_type: "text",
      media_info: null
    };
    
    addMessageToStore(testMessage);
    
    // Buscar mensagens do store
    const messages = getMessagesFromStore();
    
    return Response.json({ 
      ok: true, 
      added: testMessage,
      messages: messages,
      count: messages.length 
    });
  } catch (e: any) {
    console.error('❌ Error in test-store:', e);
    return Response.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
