import React from 'react';
import WhatsAppInbox from '@/components/whatsapp/WhatsAppInbox';

export default function WhatsAppPage() {
  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">WhatsApp Inbox</h1>
        <p className="text-gray-600 mt-2">
          Gerencie todas as conversas do WhatsApp em um só lugar
        </p>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-[calc(100vh-200px)]">
        <WhatsAppInbox />
      </div>
    </div>
  );
}

