import { OrderSummary } from "@/types/sa-types";
import { SANDBOX_ORDERS } from "./sandbox-data";

export async function lookupOrder(orderNumberInput: string): Promise<OrderSummary | null> {
  const normalized = orderNumberInput.replace(/^#/, "").trim().toUpperCase();
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
  const apiVersion = process.env.SHOPIFY_API_VERSION || "2026-01";

  if (!domain || !token) {
    return SANDBOX_ORDERS[normalized] || null;
  }

  const query = `
    query LookupOrder($query: String!) {
      orders(first: 1, query: $query) {
        edges {
          node {
            name
            displayFinancialStatus
            displayFulfillmentStatus
            totalPriceSet {
              shopMoney {
                amount
                currencyCode
              }
            }
            fulfillments(first: 1) {
              trackingInfo(first: 1) {
                number
                url
              }
            }
            lineItems(first: 10) {
              edges {
                node {
                  title
                  variantTitle
                  quantity
                }
              }
            }
          }
        }
      }
    }
  `;

  try {
    const res = await fetch(`https://${domain}/admin/api/${apiVersion}/graphql.json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": token,
      },
      body: JSON.stringify({
        query,
        variables: { query: `name:#${normalized}` },
      }),
    });

    if (!res.ok) {
      return SANDBOX_ORDERS[normalized] || null;
    }

    const json = await res.json();
    const node = json?.data?.orders?.edges?.[0]?.node;
    if (!node) return SANDBOX_ORDERS[normalized] || null;

    const tracking = node.fulfillments?.[0]?.trackingInfo?.[0];
    return {
      orderNumber: node.name,
      financialStatus: node.displayFinancialStatus || "PAID",
      fulfillmentStatus: node.displayFulfillmentStatus || "UNFULFILLED",
      totalPrice: node.totalPriceSet?.shopMoney?.amount || "0.00",
      currency: node.totalPriceSet?.shopMoney?.currencyCode || "USD",
      trackingNumber: tracking?.number,
      trackingUrl: tracking?.url,
      items: (node.lineItems?.edges || []).map((edge: { node: { title: string; variantTitle?: string; quantity: number } }) => ({
        title: edge.node.title,
        variant: edge.node.variantTitle || "Standard",
        quantity: edge.node.quantity,
      })),
      source: "shopify_live",
    };
  } catch {
    return SANDBOX_ORDERS[normalized] || null;
  }
}
