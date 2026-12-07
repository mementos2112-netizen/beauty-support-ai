import "server-only";
import { ChatTurn, EscalationTicket, OrderSummary, StoreConfig } from "@/types/sa-types";
import { GEMINI_MODEL, GeminiError, generateGeminiReply, recordGeminiStatus, resolveGeminiApiKey } from "./gemini";
import { lookupOrder } from "./shopify";

const ORDER_CODE = /#?([a-z]{2}-\d{4})/i;
const ADVERSE_REACTION =
  /\b(rash|burn(s|ed|ing)?|allerg(y|ic|ies)|reaction|swell(ing|ed)?|hives|itch(y|ing)?|sting(s|ing)?|blister(s|ed|ing)?|irritat(ed|ion|ing)|can'?t breathe)\b/i;

function findOrderCode(message: string, history: ChatTurn[]): string | null {
  const direct = message.match(ORDER_CODE);
  if (direct) return direct[1].toUpperCase();

  for (let i = history.length - 1; i >= 0; i--) {
    const turn = history[i];
    if (turn.role !== "user") continue;
    const match = turn.content.match(ORDER_CODE);
    if (match) return match[1].toUpperCase();
  }
  return null;
}

function createSafetyTicket(message: string, store: StoreConfig, orderNumber?: string): EscalationTicket {
  return {
    id: `ESC-${Math.floor(400 + Math.random() * 500)}`,
    storeName: store.name,
    orderNumber: orderNumber ? `#${orderNumber}` : undefined,
    reason: "skin_reaction_or_allergy",
    summary: message,
    status: "Open",
    createdAt: new Date().toISOString(),
  };
}

function formatOrder(order: OrderSummary): string {
  const itemsText = order.items.map((i) => `${i.quantity}x ${i.title} (${i.variant})`).join(", ");
  return `Order ${order.orderNumber} is currently **${order.fulfillmentStatus}** (${order.financialStatus}).\n\nItems: ${itemsText}\nTotal: ${order.totalPrice} ${order.currency}${order.trackingNumber ? `\nTracking: ${order.trackingNumber}` : ""}`;
}

/** Deterministic, offline responder used when Gemini is unavailable. */
export async function sandboxResponder(message: string, store: StoreConfig): Promise<ChatTurn> {
  const lower = message.toLowerCase();
  const toolTrace: string[] = [];

  const orderMatch = message.match(ORDER_CODE);
  if (orderMatch) {
    const code = orderMatch[1].toUpperCase();
    toolTrace.push(`lookupOrder("#${code}")`);
    const order = await lookupOrder(code);
    if (order) {
      return { role: "assistant", content: formatOrder(order), toolTrace };
    }
    return {
      role: "assistant",
      content: `I couldn't find an order matching #${code}. Please double-check the order number (for sandbox testing, try #AB-1042 or #AB-1099).`,
      toolTrace,
    };
  }

  if (ADVERSE_REACTION.test(message)) {
    toolTrace.push("createEscalationTicket(skin_reaction_or_allergy)");
    return {
      role: "assistant",
      content:
        "Please stop using the product right away and rinse the area gently with cool water. If you experience severe swelling or difficulty breathing, seek medical care immediately.\n\nI have flagged this as a priority safety ticket for our human specialist team to follow up.",
      toolTrace,
      escalationCreated: createSafetyTicket(message, store),
    };
  }

  if (lower.includes("retinol") || lower.includes("niacinamide") || lower.includes("layer")) {
    return {
      role: "assistant",
      content:
        "You can safely pair 10% Niacinamide Serum with Barrier Repair Ceramide Cream—apply niacinamide on clean, slightly damp skin first, then seal with ceramide cream. If you also use retinol, alternate nights or apply niacinamide underneath to buffer irritation.",
      toolTrace: ["skincareKnowledgeBase(ingredient_compatibility)"],
    };
  }

  return {
    role: "assistant",
    content: `Welcome to ${store.name}! I can track your order (try asking about #AB-1042), check skincare ingredient layering, or escalate urgent product issues to a specialist.`,
    toolTrace: ["sandboxResponder()"],
  };
}

export async function runSupportAgent(message: string, history: ChatTurn[], store: StoreConfig): Promise<ChatTurn> {
  const resolved = resolveGeminiApiKey();
  if (!resolved) {
    recordGeminiStatus("fallback", "missing_api_key");
    return sandboxResponder(message, store);
  }
  const { apiKey } = resolved;

  try {
    const toolTrace: string[] = [];
    const orderCode = findOrderCode(message, history);
    let orderLookup: { orderNumber: string; order: OrderSummary | null } | null = null;
    if (orderCode) {
      toolTrace.push(`lookupOrder("#${orderCode}")`);
      orderLookup = { orderNumber: `#${orderCode}`, order: await lookupOrder(orderCode) };
    }

    let safetyTicket: EscalationTicket | null = null;
    if (ADVERSE_REACTION.test(message)) {
      toolTrace.push("createEscalationTicket(skin_reaction_or_allergy)");
      safetyTicket = createSafetyTicket(message, store, orderLookup?.order ? orderCode ?? undefined : undefined);
    }

    const { text: content, model } = await generateGeminiReply({ apiKey, message, history, store, orderLookup, safetyTicket });
    toolTrace.push(model);
    recordGeminiStatus("success", undefined, { model, historyTurns: history.length });

    return {
      role: "assistant",
      content,
      toolTrace,
      escalationCreated: safetyTicket ?? undefined,
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    const upstreamError = err instanceof GeminiError ? err.upstream : undefined;
    recordGeminiStatus("fallback", reason, {
      model: upstreamError?.model ?? GEMINI_MODEL,
      upstreamError,
      historyTurns: history.length,
      finishReason: err instanceof GeminiError ? err.finishReason : undefined,
    });
    console.warn("Gemini unavailable, using sandboxResponder():", reason);
    return sandboxResponder(message, store);
  }
}
