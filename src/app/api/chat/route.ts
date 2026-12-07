import { NextRequest, NextResponse } from "next/server";
import { runSupportAgent } from "@/lib/ai-agent";
import { SANDBOX_STORES } from "@/lib/sandbox-data";
import { ChatTurn, StoreConfig } from "@/types/sa-types";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    if (!message) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const history: ChatTurn[] = Array.isArray(body?.history) ? body.history : [];
    const store: StoreConfig = body?.store || SANDBOX_STORES[0];

    const reply = await runSupportAgent(message, history, store);
    return NextResponse.json({ reply }, { headers: CORS_HEADERS });
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json(
      { error: "Failed to process support request." },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
