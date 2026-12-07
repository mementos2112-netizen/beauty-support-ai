"use client";

import { useState } from "react";
import { SANDBOX_STORES, INITIAL_ESCALATIONS } from "@/lib/sandbox-data";
import { ChatTurn, EscalationTicket, StoreConfig } from "@/types/sa-types";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { StatCards } from "@/components/dashboard/stat-cards";
import { ChatSimulator } from "@/components/dashboard/chat-simulator";
import { EmbedSnippet } from "@/components/dashboard/embed-snippet";
import { EscalationQueue } from "@/components/dashboard/escalation-queue";

export default function DashboardPage() {
  const [selectedStore, setSelectedStore] = useState<StoreConfig>(SANDBOX_STORES[0]);
  const [messages, setMessages] = useState<ChatTurn[]>([
    { role: "assistant", content: SANDBOX_STORES[0].greeting },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [escalations, setEscalations] = useState<EscalationTicket[]>(INITIAL_ESCALATIONS);

  function handleStoreSwitch(store: StoreConfig) {
    setSelectedStore(store);
    setMessages([{ role: "assistant", content: store.greeting }]);
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextHistory: ChatTurn[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory,
          store: selectedStore,
        }),
      });
      const data = await res.json();
      if (data?.reply) {
        setMessages((prev) => [...prev, data.reply]);
        if (data.reply.escalationCreated) {
          setEscalations((prev) => [data.reply.escalationCreated, ...prev]);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data?.error || "Unable to get a response." },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Network error contacting /api/chat." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const openEscalations = escalations.filter((t) => t.status === "Open").length;

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6">
      <DashboardHeader
        stores={SANDBOX_STORES}
        selectedStoreId={selectedStore.id}
        onSelectStore={handleStoreSwitch}
      />

      <StatCards store={selectedStore} openEscalations={openEscalations} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <ChatSimulator
          store={selectedStore}
          messages={messages}
          input={input}
          loading={loading}
          onInputChange={setInput}
          onSend={sendMessage}
        />

        <aside className="flex flex-col gap-6 lg:col-span-2">
          <EmbedSnippet store={selectedStore} />
          <EscalationQueue tickets={escalations} />
        </aside>
      </div>
    </main>
  );
}
