import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ 
    WS_BOT_URL: process.env.WS_BOT_URL,
    NODE_ENV: process.env.NODE_ENV,
    allEnv: Object.keys(process.env).filter(key => key.includes('WS') || key.includes('BOT'))
  });
}

