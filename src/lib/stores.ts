import { StoreConfig } from "@/types/sa-types";
import { SANDBOX_STORES } from "./sandbox-data";

const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const MAX_STORE_NAME_LENGTH = 80;

export interface StoreLookupInput {
  id?: unknown;
  name?: unknown;
  accentColor?: unknown;
}

function sanitizeName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, MAX_STORE_NAME_LENGTH);
  return cleaned || null;
}

export function sanitizeAccent(value: unknown, fallback: string): string {
  return typeof value === "string" && HEX_COLOR.test(value) ? value : fallback;
}

/**
 * Resolves the active store on the server. Known store IDs always map to the
 * trusted server-side profile; unknown storefronts (e.g. a merchant's embed
 * snippet) only get a sanitized display name and accent color.
 */
export function resolveStore(input: StoreLookupInput | undefined | null): StoreConfig {
  const known = SANDBOX_STORES.find((s) => s.id === input?.id);
  if (known) return known;

  const fallback = SANDBOX_STORES[0];
  const name = sanitizeName(input?.name);
  if (!name) return fallback;

  return {
    ...fallback,
    id: "embed",
    name,
    domain: "",
    accentColor: sanitizeAccent(input?.accentColor, fallback.accentColor),
    greeting: `Hi! Welcome to ${name}. Ask me about your order, skincare layering, or ingredient safety.`,
  };
}
