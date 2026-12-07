"use client";

import { useState } from "react";
import { Check, Code2, Copy } from "lucide-react";
import { StoreConfig } from "@/types/sa-types";

const WIDGET_ORIGIN = "https://beauty-support-ai.vercel.app";

export function EmbedSnippet({ store }: { store: StoreConfig }) {
  const [copied, setCopied] = useState(false);
  const snippet = `<script src="${WIDGET_ORIGIN}/widget.js" data-store-id="${store.id}" data-store-name="${store.name}" data-accent="${store.accentColor}" defer></script>`;

  async function copySnippet() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Code2 className="size-4 text-muted-foreground" aria-hidden="true" />
            Shopify Storefront Embed
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Paste this script tag before <code className="font-mono text-xs">{"</body>"}</code> in your Shopify theme.
          </p>
        </div>
        <button
          type="button"
          onClick={copySnippet}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
        >
          {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto rounded-lg bg-primary p-4 font-mono text-xs leading-relaxed text-primary-foreground">
        <code>{snippet}</code>
      </pre>
    </div>
  );
}
