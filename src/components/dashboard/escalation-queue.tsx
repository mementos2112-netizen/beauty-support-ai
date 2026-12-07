import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { EscalationTicket } from "@/types/sa-types";

const REASON_LABELS: Record<EscalationTicket["reason"], string> = {
  skin_reaction_or_allergy: "Skin reaction / allergy",
  damaged_item: "Damaged item",
  refund_or_billing: "Refund / billing",
  human_requested: "Human requested",
};

export function EscalationQueue({ tickets }: { tickets: EscalationTicket[] }) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Escalation Queue</h2>
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
          {tickets.length}
        </span>
      </div>

      {tickets.length === 0 ? (
        <p className="text-sm text-muted-foreground">No escalations right now.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {tickets.map((ticket) => {
            const isOpen = ticket.status === "Open";
            return (
              <li key={ticket.id} className="flex flex-col gap-2 rounded-lg border bg-background p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <AlertTriangle className="size-4 shrink-0 text-brand" aria-hidden="true" />
                    <span className="font-mono text-xs font-semibold">{ticket.id}</span>
                    <span className="truncate text-xs text-muted-foreground">{REASON_LABELS[ticket.reason]}</span>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                      isOpen ? "bg-brand-soft text-brand-foreground" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {!isOpen && <CheckCircle2 className="size-3" aria-hidden="true" />}
                    {ticket.status}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-foreground/80">{ticket.summary}</p>
                {(ticket.orderNumber || ticket.customerEmail) && (
                  <p className="text-xs text-muted-foreground">
                    {[ticket.orderNumber, ticket.customerEmail].filter(Boolean).join(" · ")}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
