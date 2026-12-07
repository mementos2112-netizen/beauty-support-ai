import { NextRequest, NextResponse } from "next/server";
import { runSupportAgent, sandboxResponder } from "@/lib/ai-agent";
import { resolveStore } from "@/lib/stores";
import { ChatTurn } from "@/types/sa-types";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_TURNS = 12;

function sanitizeHistory(raw: unknown, currentMessage: string): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  const turns: ChatTurn[] = raw
    .filter(
      (t): t is { role: "user" | "assistant"; content: string } =>
        !!t &&
        typeof t === "object" &&
        (t.role === "user" || t.role === "assistant") &&
        typeof t.content === "string" &&
        t.content.trim().length > 0,
    )
    .map((t) => ({ role: t.role, content: t.content.slice(0, MAX_MESSAGE_LENGTH) }));

  const last = turns[turns.length - 1];
  if (last?.role === "user" && last.content.trim() === currentMessage) {
    turns.pop();
  }
  return turns.slice(-MAX_HISTORY_TURNS);
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400, headers: CORS_HEADERS });
  }

  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message) {
    return NextResponse.json({ error: "Message is required." }, { status: 400, headers: CORS_HEADERS });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.` },
      { status: 400, headers: CORS_HEADERS },
    );
  }

  const storeInput = (body.store && typeof body.store === "object" ? body.store : {}) as Record<string, unknown>;
  const store = resolveStore({
    id: body.storeId ?? storeInput.id,
    name: body.storeName ?? storeInput.name,
    accentColor: body.accentColor ?? storeInput.accentColor,
  });
  const history = sanitizeHistory(body.history, message);

  try {
    const reply = await runSupportAgent(message, history, store);
    return NextResponse.json({ reply }, { headers: CORS_HEADERS });
  } catch (err) {
    console.error("Chat API error, falling back to sandboxResponder():", err);
    const reply = await sandboxResponder(message, store).catch(() => ({
      role: "assistant" as const,
      content: `Thanks for reaching out to ${store.name}! Our assistant is briefly unavailable—please try again in a moment.`,
    }));
    return NextResponse.json({ reply }, { headers: CORS_HEADERS });
  }
}
