import type { Metadata } from "next";
import { EmbedChat } from "@/components/embed/embed-chat";
import { resolveStore } from "@/lib/stores";

export const metadata: Metadata = {
  title: "Beauty Support Chat",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function EmbedPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const store = resolveStore({
    id: first(params.store),
    name: first(params.name),
    accentColor: first(params.accent),
  });

  return <EmbedChat store={store} />;
}
