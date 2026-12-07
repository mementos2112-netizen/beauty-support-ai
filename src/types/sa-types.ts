export type PlanTier = "Starter" | "Growth" | "Pro";

export interface StoreConfig {
  id: string;
  name: string;
  domain: string;
  plan: PlanTier;
  status: "Active" | "Trial" | "Paused";
  accentColor: string;
  greeting: string;
  deflectionRate: string;
  monthlyConversations: number;
  strictSafetyMode: boolean;
}

export interface OrderSummary {
  orderNumber: string;
  financialStatus: string;
  fulfillmentStatus: string;
  totalPrice: string;
  currency: string;
  trackingNumber?: string;
  trackingUrl?: string;
  items: { title: string; variant: string; quantity: number }[];
  source: "shopify_live" | "sandbox";
}

export interface EscalationTicket {
  id: string;
  storeName: string;
  orderNumber?: string;
  customerEmail?: string;
  reason: "skin_reaction_or_allergy" | "damaged_item" | "refund_or_billing" | "human_requested";
  summary: string;
  status: "Open" | "Resolved";
  createdAt: string;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
  toolTrace?: string[];
  escalationCreated?: EscalationTicket;
}
