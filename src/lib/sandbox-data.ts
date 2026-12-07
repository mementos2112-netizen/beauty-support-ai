import { EscalationTicket, OrderSummary, StoreConfig } from "@/types/sa-types";

export const SANDBOX_STORES: StoreConfig[] = [
  {
    id: "store-glow",
    name: "Velvet & Dew Skincare",
    domain: "velvet-dew.myshopify.com",
    plan: "Growth",
    status: "Active",
    accentColor: "#b85d79",
    greeting: "Hi! Ask me about order tracking (#AB-1042), skincare layering, or ingredient safety.",
    deflectionRate: "72%",
    monthlyConversations: 1420,
    strictSafetyMode: true,
  },
  {
    id: "store-botanica",
    name: "Lumina Botanica",
    domain: "lumina-botanica.myshopify.com",
    plan: "Pro",
    status: "Active",
    accentColor: "#2f6f5e",
    greeting: "Welcome to Lumina Botanica! Need help finding your order or checking active ingredients?",
    deflectionRate: "79%",
    monthlyConversations: 3890,
    strictSafetyMode: true,
  },
];

export const SANDBOX_ORDERS: Record<string, OrderSummary> = {
  "AB-1042": {
    orderNumber: "#AB-1042",
    financialStatus: "PAID",
    fulfillmentStatus: "IN_TRANSIT",
    totalPrice: "68.00",
    currency: "USD",
    trackingNumber: "1Z999AA10123456784",
    trackingUrl: "https://www.ups.com/track?tracknum=1Z999AA10123456784",
    items: [
      { title: "Barrier Repair Ceramide Cream", variant: "50ml Jar", quantity: 1 },
      { title: "10% Niacinamide + Zinc Serum", variant: "30ml Dropper", quantity: 1 },
    ],
    source: "sandbox",
  },
  "AB-1099": {
    orderNumber: "#AB-1099",
    financialStatus: "PAID",
    fulfillmentStatus: "DELIVERED",
    totalPrice: "42.00",
    currency: "USD",
    trackingNumber: "9400111899223344556677",
    trackingUrl: "https://tools.usps.com/go/TrackConfirmAction?tLabels=9400111899223344556677",
    items: [
      { title: "Gentle Oat Milk Cleanser", variant: "150ml Pump", quantity: 1 },
    ],
    source: "sandbox",
  },
};

export const INITIAL_ESCALATIONS: EscalationTicket[] = [
  {
    id: "ESC-301",
    storeName: "Velvet & Dew Skincare",
    orderNumber: "#AB-1018",
    customerEmail: "maya.k@example.com",
    reason: "skin_reaction_or_allergy",
    summary: "Customer reported mild redness after combining retinol serum with exfoliating toner.",
    status: "Open",
    createdAt: "2026-12-07T08:15:00Z",
  },
];
