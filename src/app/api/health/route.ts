import { NextResponse } from "next/server";
import { GEMINI_MODEL, getLastGeminiStatus, resolveGeminiApiKey } from "@/lib/gemini";

export const dynamic = "force-dynamic";

export async function GET() {
  const gemini = resolveGeminiApiKey();
  const hasShopify = Boolean(
    process.env.SHOPIFY_STORE_DOMAIN && process.env.SHOPIFY_ADMIN_ACCESS_TOKEN
  );

  return NextResponse.json({
    status: "ok",
    mode: gemini && hasShopify ? "live" : "sandbox",
    integrations: {
      gemini: gemini ? "configured" : "sandbox",
      shopify: hasShopify ? "configured" : "sandbox",
    },
    gemini: {
      model: GEMINI_MODEL,
      keySource: gemini?.envName ?? null,
      lastResult: getLastGeminiStatus(),
    },
    timestamp: new Date().toISOString(),
  });
}
