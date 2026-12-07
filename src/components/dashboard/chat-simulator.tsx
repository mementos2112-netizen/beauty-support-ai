import { Bot, Loader2, MessageCircle, SendHorizontal, Wrench } from "lucide-react";
import { ChatTurn, StoreConfig } from "@/types/sa-types";

const QUICK_PROMPTS = [
  "Where is order #AB-1042?",
  "Can I layer niacinamide with retinol?",
  "I got a red rash after using the serum",
];

interface ChatSimulatorProps {
  store: StoreConfig;
  messages: ChatTurn[];
  input: string;
  loading: boolean;
  onInputChange: (value: string) => void;
  onSend: (text: string) => void;
}

export function ChatSimulator({ store, messages, input, loading, onInputChange, onSend }: ChatSimulatorProps) {
  return (
    <section
      aria-label="Live widget simulator"
      className="flex flex-col overflow-hidden rounded-lg border bg-card shadow-sm lg:col-span-3"
    >
      <div
        className="flex items-center justify-between gap-3 px-5 py-4 text-primary-foreground"
        style={{ backgroundColor: store.accentColor }}
      >
        <div className="flex items-center gap-2.5">
          <MessageCircle className="size-5" aria-hidden="true" />
          <div className="flex flex-col">
            <span className="text-sm font-semibold">Live Widget Simulator</span>
            <span className="text-xs opacity-80">{store.name}</span>
          </div>
        </div>
        <span className="rounded-full bg-primary/20 px-2.5 py-1 text-xs font-medium">{store.plan} plan</span>
      </div>

      <div className="flex h-96 flex-col gap-3 overflow-y-auto bg-muted/60 p-5" aria-live="polite">
        {messages.map((m, idx) =>
          m.role === "user" ? (
            <div
              key={idx}
              className="ml-auto max-w-[85%] whitespace-pre-line rounded-2xl rounded-br-md px-4 py-2.5 text-sm leading-relaxed text-primary-foreground shadow-sm"
              style={{ backgroundColor: store.accentColor }}
            >
              {m.content}
            </div>
          ) : (
            <div key={idx} className="flex max-w-[85%] items-end gap-2">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full border bg-card text-muted-foreground">
                <Bot className="size-4" aria-hidden="true" />
              </span>
              <div className="whitespace-pre-line rounded-2xl rounded-bl-md border bg-card px-4 py-2.5 text-sm leading-relaxed shadow-sm">
                {m.content}
                {m.toolTrace && m.toolTrace.length > 0 && (
                  <div className="mt-2 flex items-center gap-1.5 border-t pt-2 font-mono text-[11px] text-muted-foreground">
                    <Wrench className="size-3" aria-hidden="true" />
                    {m.toolTrace.join(" → ")}
                  </div>
                )}
              </div>
            </div>
          ),
        )}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            Agent is checking store records…
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-t bg-card px-4 py-3">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={loading}
            onClick={() => onSend(prompt)}
            className="rounded-full border bg-card px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSend(input);
        }}
        className="flex items-center gap-2 border-t bg-card p-3"
      >
        <label htmlFor="chat-input" className="sr-only">
          Message
        </label>
        <input
          id="chat-input"
          type="text"
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder="Ask about #AB-1042, ingredients, or report a reaction…"
          className="h-10 flex-1 rounded-lg border bg-background px-3.5 text-sm outline-none transition focus:border-foreground/30 focus:ring-2 focus:ring-foreground/10"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{ backgroundColor: store.accentColor }}
        >
          <SendHorizontal className="size-4" aria-hidden="true" />
          Send
        </button>
      </form>
    </section>
  );
}
