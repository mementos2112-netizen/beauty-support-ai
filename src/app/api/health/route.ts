import { NextResponse } from "next/server";

export async function GET() {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasShopify = Boolean(
    process.env.SHOPIFY_STORE_DOMAIN && process.env.SHOPIFY_ADMIN_ACCESS_TOKEN
  );

  return NextResponse.json({
    status: "ok",
    mode: hasGemini && hasShopify ? "live" : "sandbox",
    integrations: {
      gemini: hasGemini ? "configured" : "sandbox",
      shopify: hasShopify ? "configured" : "sandbox",
    },
    timestamp: new Date().toISOString(),
  });
}
