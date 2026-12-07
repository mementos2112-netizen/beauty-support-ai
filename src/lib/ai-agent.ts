import OpenAI from "openai";
import { ChatTurn, EscalationTicket, StoreConfig } from "@/types/sa-types";
import { lookupOrder } from "./shopify";

function buildSandboxReply(message: string, store: StoreConfig): Promise<ChatTurn> {
  return (async () => {
    const lower = message.toLowerCase();
    const toolTrace: string[] = [];

    const orderMatch = message.match(/#?([a-z]{2}-\d{4})/i);
    if (orderMatch) {
      const code = orderMatch[1].toUpperCase();
      toolTrace.push(`lookupOrder("#${code}")`);
      const order = await lookupOrder(code);
      if (order) {
        const itemsText = order.items.map((i) => `${i.quantity}x ${i.title} (${i.variant})`).join(", ");
        return {
          role: "assistant",
          content: `Order ${order.orderNumber} is currently **${order.fulfillmentStatus}** (${order.financialStatus}).\n\nItems: ${itemsText}\nTotal: ${order.totalPrice} ${order.currency}${order.trackingNumber ? `\nTracking: ${order.trackingNumber}` : ""}`,
          toolTrace,
        };
      }
      return {
        role: "assistant",
        content: `I couldn't find an order matching #${code}. Please double-check the order number (for sandbox testing, try #AB-1042 or #AB-1099).`,
        toolTrace,
      };
    }

    if (
      lower.includes("rash") ||
      lower.includes("burn") ||
      lower.includes("allergy") ||
      lower.includes("reaction") ||
      lower.includes("swelling")
    ) {
      toolTrace.push("createEscalationTicket(skin_reaction_or_allergy)");
      const ticket: EscalationTicket = {
        id: `ESC-${Math.floor(400 + Math.random() * 500)}`,
        storeName: store.name,
        reason: "skin_reaction_or_allergy",
        summary: message,
        status: "Open",
        createdAt: new Date().toISOString(),
      };
      return {
        role: "assistant",
        content:
          "Please stop using the product right away and rinse the area gently with cool water. If you experience severe swelling or difficulty breathing, seek medical care immediately.\n\nI have flagged this as a priority safety ticket for our human specialist team to follow up.",
        toolTrace,
        escalationCreated: ticket,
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
  })();
}

export async function runSupportAgent( message: string, history: ChatTurn[], store: StoreConfig ): Promise<ChatTurn> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return buildSandboxReply(message, store);
  }

  const client = new OpenAI({ apiKey });
  const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";
  const toolTrace: string[] = [];
  let escalationCreated: EscalationTicket | undefined;

  const tools: OpenAI.Chat.Completions.ChatCompletionTool[] = [
    {
      type: "function",
      function: {
        name: "lookup_order",
        description: "Look up a customer order status, items, and tracking number by order code like AB-1042.",
        parameters: {
          type: "object",
          properties: {
            order_number: { type: "string", description: "Order number such as AB-1042" },
          },
          required: ["order_number"],
        },
      },
    },
    {
      type: "function",
      function: {
        name: "escalate_ticket",
        description: "Escalate an adverse skin reaction, damaged item, or billing dispute to human support.",
        parameters: {
          type: "object",
          properties: {
            reason: {
              type: "string",
              enum: ["skin_reaction_or_allergy", "damaged_item", "refund_or_billing", "human_requested"],
            },
            summary: { type: "string" },
            order_number: { type: "string" },
          },
          required: ["reason", "summary"],
        },
      },
    },
  ];

  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    {
      role: "system",
      content: `You are the AI beauty & skincare support concierge for ${store.name}. Be concise, warm, and accurate. Always advise discontinuing use and consulting a healthcare professional if a customer reports an allergic reaction or burning.`,
    },
    ...history.slice(-6).map((turn) => ({
      role: turn.role,
      content: turn.content,
    })),
    { role: "user", content: message },
  ];

  const first = await client.chat.completions.create({
    model,
    messages,
    tools,
    tool_choice: "auto",
  });

  const assistantMsg = first.choices[0]?.message;
  if (!assistantMsg?.tool_calls?.length) {
    return {
      role: "assistant",
      content: assistantMsg?.content || "How can I help with your order or skincare routine today?",
      toolTrace,
    };
  }

  messages.push(assistantMsg);

  for (const call of assistantMsg.tool_calls) {
    if (call.type !== "function") continue;
    const args = JSON.parse(call.function.arguments || "{}");
    if (call.function.name === "lookup_order") {
      toolTrace.push(`lookup_order("${args.order_number}")`);
      const order = await lookupOrder(args.order_number || "");
      messages.push({
        role: "tool",
        tool_call_id: call.id,
        content: JSON.stringify(order || { error: "Order not found" }),
      });
    } else if (call.function.name === "escalate_ticket") {
      toolTrace.push(`escalate_ticket("${args.reason}")`);
      escalationCreated = {
        id: `ESC-${Math.floor(400 + Math.random() * 500)}`,
        storeName: store.name,
        orderNumber: args.order_number,
        reason: args.reason,
        summary: args.summary,
        status: "Open",
        createdAt: new Date().toISOString(),
      };
      messages.push({
        role: "tool",
        tool_call_id: call.id,
        content: JSON.stringify({ created: true, ticketId: escalationCreated.id }),
      });
    }
  }

  const second = await client.chat.completions.create({
    model,
    messages,
  });

  return {
    role: "assistant",
    content: second.choices[0]?.message?.content || "I've processed your request.",
    toolTrace,
    escalationCreated,
  };
}
