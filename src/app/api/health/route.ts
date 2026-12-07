import { NextResponse } from "next/server";

export async function GET() {
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);
  const hasShopify = Boolean(
    process.env.SHOPIFY_STORE_DOMAIN && process.env.SHOPIFY_ADMIN_ACCESS_TOKEN
  );

  return NextResponse.json({
    status: "ok",
    mode: hasOpenAI && hasShopify ? "live" : "sandbox",
    integrations: {
      openai: hasOpenAI ? "configured" : "sandbox",
      shopify: hasShopify ? "configured" : "sandbox",
    },
    timestamp: new Date().toISOString(),
  });
}
