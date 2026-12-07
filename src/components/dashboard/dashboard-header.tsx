import { Sparkles } from "lucide-react";
import { StoreConfig } from "@/types/sa-types";

interface DashboardHeaderProps {
  stores: StoreConfig[];
  selectedStoreId: string;
  onSelectStore: (store: StoreConfig) => void;
}

export function DashboardHeader({ stores, selectedStoreId, onSelectStore }: DashboardHeaderProps) {
  return (
    <header className="flex flex-col gap-6 border-b pb-8 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-3">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-foreground">
          <Sparkles className="size-3.5" aria-hidden="true" />
          Sandbox &amp; Live Ready
        </span>
        <div className="flex flex-col gap-1">
          <h1 className="text-balance text-3xl font-semibold tracking-tight">Beauty Support AI</h1>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
            Shopify order lookup, skincare layering guidance, and safety escalation console.
          </p>
        </div>
      </div>

      <div role="group" aria-label="Select store" className="flex w-fit gap-1 rounded-xl border bg-card p-1 shadow-sm">
        {stores.map((store) => {
          const isActive = selectedStoreId === store.id;
          return (
            <button
              key={store.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectStore(store)}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <span className="size-2 rounded-full" style={{ backgroundColor: store.accentColor }} aria-hidden="true" />
              {store.name}
            </button>
          );
        })}
      </div>
    </header>
  );
}
