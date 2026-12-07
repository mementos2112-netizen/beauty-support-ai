"use client";

import React, { useState } from "react";
import { SANDBOX_STORES, INITIAL_ESCALATIONS } from "@/lib/sandbox-data";
import { ChatTurn, EscalationTicket, StoreConfig } from "@/types/sa-types";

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

  const embedSnippet = `<script src="https://YOUR-VERCEL-DOMAIN.vercel.app/widget.js" data-store-name="${selectedStore.name}" data-accent="${selectedStore.accentColor}" defer></script>`;

  return (
    <main className="min-h-screen max-w-6xl mx-auto px-4 py-8 space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-200 pb-6">
        <div>
          <span className="inline-block text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-rose-100 text-rose-800">
            Sandbox & Live Ready
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold mt-2">Beauty Support AI</h1>
          <p className="text-sm text-neutral-600">
            Shopify order lookup, skincare layering guidance, and safety escalation console.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {SANDBOX_STORES.map((store) => (
            <button
              key={store.id}
              onClick={() => handleStoreSwitch(store)}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium border transition ${
                selectedStore.id === store.id
                  ? "bg-neutral-900 text-white border-neutral-900"
                  : "bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100"
              }`}
            >
              {store.name}
            </button>
          ))}
        </div>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-neutral-200">
          <p className="text-xs text-neutral-500 uppercase">Active Store</p>
          <p className="text-lg font-semibold mt-1">{selectedStore.name}</p>
          <p className="text-xs text-neutral-500 mt-0.5">{selectedStore.domain}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-neutral-200">
          <p className="text-xs text-neutral-500 uppercase">AI Deflection Rate</p>
          <p className="text-lg font-semibold mt-1">{selectedStore.deflectionRate}</p>
          <p className="text-xs text-neutral-500 mt-0.5">{selectedStore.monthlyConversations.toLocaleString()} chats / mo</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-neutral-200">
          <p className="text-xs text-neutral-500 uppercase">Open Safety Escalations</p>
          <p className="text-lg font-semibold mt-1">{escalations.length}</p>
          <p className="text-xs text-neutral-500 mt-0.5">Allergy & reaction triage active</p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <section className="lg:col-span-3 bg-white rounded-2xl border border-neutral-200 flex flex-col overflow-hidden">
          <div
            className="px-5 py-4 text-white font-semibold flex items-center justify-between"
            style={{ backgroundColor: selectedStore.accentColor }}
          >
            <span>Live Widget Simulator 鈥� {selectedStore.name}</span>
            <span className="text-xs bg-black/20 px-2.5 py-1 rounded-full">{selectedStore.plan}</span>
          </div>

          <div className="p-4 h-80 overflow-y-auto space-y-3 bg-neutral-50">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line ${
                  m.role === "user"
                    ? "ml-auto text-white"
                    : "bg-white border border-neutral-200 text-neutral-800"
                }`}
                style={m.role === "user" ? { backgroundColor: selectedStore.accentColor } : undefined}
              >
                {m.content}
                {m.toolTrace && m.toolTrace.length > 0 && (
                  <div className="mt-2 pt-1.5 border-t border-neutral-100 text-[11px] font-mono text-neutral-500">
                    Tools: {m.toolTrace.join(" -> ")}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-xs text-neutral-500 italic">Agent is checking store records...</div>
            )}
          </div>

          <div className="px-4 py-2 bg-white border-t border-neutral-100 flex flex-wrap gap-2">
            {[
              "Where is order #AB-1042?",
              "Can I layer niacinamide with retinol?",
              "I got a red rash after using the serum",
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="text-xs px-2.5 py-1 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex border-t border-neutral-200 bg-white"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about #AB-1042, ingredients, or report a reaction..."
              className="flex-1 px-4 py-3 text-sm outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              style={{ backgroundColor: selectedStore.accentColor }}
            >
              Send
            </button>
          </form>
        </section>

        <aside className="lg:col-span-2 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-neutral-200 space-y-3">
            <h2 className="font-semibold text-base">Shopify Storefront Embed</h2>
            <p className="text-xs text-neutral-600">
              Paste this script tag before <code>&lt;/body&gt;</code> in your Shopify theme:
            </p>
            <pre className="p-3 rounded-lg bg-neutral-900 text-neutral-100 text-xs overflow-x-auto">
              {embedSnippet}
            </pre>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-neutral-200 space-y-3">
            <h2 className="font-semibold text-base">Escalation Queue</h2>
            <div className="space-y-2.5">
              {escalations.map((ticket) => (
                <div key={ticket.id} className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs space-y-1">
                  <div className="flex items-center justify-between font-semibold text-rose-900">
                    <span>{ticket.id} 鈥� {ticket.reason}</span>
                    <span>{ticket.status}</span>
                  </div>
                  <p className="text-neutral-700">{ticket.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
