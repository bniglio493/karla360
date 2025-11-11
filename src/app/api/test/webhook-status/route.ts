import { NextRequest, NextResponse } from 'next/server';

let lastWebhookCall: any = null;
let webhookCallCount = 0;

export async function GET(request: NextRequest) {
  return NextResponse.json({
    lastCall: lastWebhookCall,
    totalCalls: webhookCallCount,
    timestamp: new Date().toISOString()
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    lastWebhookCall = {
      body,
      timestamp: new Date().toISOString()
    };
    webhookCallCount++;
    
    console.log('📊 Webhook status updated:', {
      totalCalls: webhookCallCount,
      lastCall: lastWebhookCall
    });
    
    return NextResponse.json({
      success: true,
      message: 'Webhook call recorded'
    });
    
  } catch (error) {
    console.error('Error in webhook-status:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
