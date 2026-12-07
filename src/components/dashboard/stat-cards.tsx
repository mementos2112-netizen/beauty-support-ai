import { MessagesSquare, ShieldAlert, Store } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { StoreConfig } from "@/types/sa-types";

interface StatCardsProps {
  store: StoreConfig;
  openEscalations: number;
}

interface Stat {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
}

export function StatCards({ store, openEscalations }: StatCardsProps) {
  const stats: Stat[] = [
    { label: "Active store", value: store.name, detail: store.domain, icon: Store },
    {
      label: "AI deflection rate",
      value: store.deflectionRate,
      detail: `${store.monthlyConversations.toLocaleString()} chats / month`,
      icon: MessagesSquare,
    },
    {
      label: "Open safety escalations",
      value: String(openEscalations),
      detail: "Allergy & reaction triage active",
      icon: ShieldAlert,
    },
  ];

  return (
    <section aria-label="Store overview" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {stats.map(({ label, value, detail, icon: Icon }) => (
        <div key={label} className="flex flex-col gap-3 rounded-lg border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
            <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="truncate text-xl font-semibold tracking-tight">{value}</p>
            <p className="truncate text-xs text-muted-foreground">{detail}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
