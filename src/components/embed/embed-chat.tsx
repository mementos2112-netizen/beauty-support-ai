"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, SendHorizontal, ShieldAlert } from "lucide-react";
import { ChatTurn, StoreConfig } from "@/types/sa-types";

const QUICK_PROMPTS = ["Where is my order?", "Can I layer niacinamide with retinol?", "I have a reaction to a product"];

export function EmbedChat({ store }: { store: StoreConfig }) {
  const [messages, setMessages] = useState<ChatTurn[]>([{ role: "assistant", content: store.greeting }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const history = messages;
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: history.map(({ role, content }) => ({ role, content })),
          storeId: store.id,
          storeName: store.name,
          accentColor: store.accentColor,
        }),
      });
      const data = await res.json();
      const reply: ChatTurn = data?.reply ?? {
        role: "assistant",
        content: data?.error || "Sorry, I couldn't get a response. Please try again.",
      };
      setMessages((prev) => [...prev, reply]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "I'm having trouble connecting right now. Please try again in a moment." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex h-dvh flex-col bg-card text-card-foreground">
      <header
        className="flex shrink-0 items-center gap-2.5 px-4 py-3 text-primary-foreground"
        style={{ backgroundColor: store.accentColor }}
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-primary/20">
          <Bot className="size-4" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col">
          <h1 className="truncate text-sm font-semibold">{store.name}</h1>
          <p className="text-xs opacity-80">Beauty & skincare support</p>
        </div>
      </header>

      <div
        ref={scrollRef}
        className="flex flex-1 flex-col gap-3 overflow-y-auto bg-muted/60 p-4"
        aria-live="polite"
        aria-label="Conversation"
      >
        {messages.map((m, idx) =>
          m.role === "user" ? (
            <div
              key={idx}
              className="ml-auto max-w-[85%] whitespace-pre-line rounded-2xl rounded-br-md px-3.5 py-2 text-sm leading-relaxed text-primary-foreground"
              style={{ backgroundColor: store.accentColor }}
            >
              {m.content}
            </div>
          ) : (
            <div
              key={idx}
              className="max-w-[85%] whitespace-pre-line rounded-2xl rounded-bl-md border bg-card px-3.5 py-2 text-sm leading-relaxed"
            >
              {m.content}
              {m.escalationCreated && (
                <p className="mt-2 flex items-center gap-1.5 border-t pt-2 text-xs font-medium text-brand-foreground">
                  <ShieldAlert className="size-3.5" aria-hidden="true" />
                  Priority ticket {m.escalationCreated.id} sent to a specialist
                </p>
              )}
            </div>
          ),
        )}
        {loading && (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            Typing…
          </p>
        )}
      </div>

      {messages.length === 1 && (
        <div className="flex shrink-0 flex-wrap gap-2 border-t px-3 py-2.5">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => sendMessage(prompt)}
              className="rounded-full border bg-card px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex shrink-0 items-center gap-2 border-t p-3"
      >
        <label htmlFor="embed-chat-input" className="sr-only">
          Message
        </label>
        <input
          id="embed-chat-input"
          type="text"
          value={input}
          maxLength={2000}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about an order or ingredient…"
          autoComplete="off"
          className="h-10 min-w-0 flex-1 rounded-lg border bg-background px-3 text-sm outline-none transition focus:border-foreground/30 focus:ring-2 focus:ring-foreground/10"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{ backgroundColor: store.accentColor }}
        >
          <SendHorizontal className="size-4" aria-hidden="true" />
        </button>
      </form>
    </main>
  );
}
