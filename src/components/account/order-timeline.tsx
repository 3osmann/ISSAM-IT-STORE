"use client";

import { Check, Package, Truck, PackageCheck, XCircle, RotateCcw, PackageOpen, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

type HistoryEntry = { status: string; note: string | null; changedAt: Date };

const STEPS = [
  { status: "PENDING", icon: Clock },
  { status: "CONFIRMED", icon: Package },
  { status: "PREPARING", icon: PackageOpen },
  { status: "SHIPPING", icon: Truck },
  { status: "DELIVERED", icon: PackageCheck },
];

const STEP_LABELS: Record<string, string> = {
  PENDING: "Placed",
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing",
  SHIPPING: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export function OrderTimeline({ history, currentIndex, status }: { history: HistoryEntry[]; currentIndex: number; status: string }) {
  const isCancelled = status === "CANCELLED" || status === "REFUNDED";
  const CancelledIcon = status === "REFUNDED" ? RotateCcw : XCircle;

  return (
    <div className="glass-card p-6">
      <div className="flex flex-wrap items-center justify-between">
        {STEPS.map((step, i) => {
          const done = isCancelled ? i < currentIndex : i <= currentIndex;
          const current = !isCancelled && i === currentIndex;
          const Icon = step.icon;
          return (
            <div key={step.status} className="relative flex flex-1 flex-col items-center gap-2">
              {i > 0 && (
                <div className={cn("absolute right-1/2 top-5 h-0.5 w-full -translate-y-1/2", done ? "bg-primary" : "bg-muted")} />
              )}
              <div
                className={cn(
                  "relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition",
                  done ? "border-primary bg-primary text-primary-foreground" : "border-muted bg-background text-muted-foreground",
                  current && "shadow-glow"
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
              <p className={cn("text-xs font-medium", done ? "text-primary" : "text-muted-foreground")}>{STEP_LABELS[step.status]}</p>
              {history.find((h) => h.status === step.status) && (
                <p className="text-[10px] text-muted-foreground">
                  {new Date(history.find((h) => h.status === step.status)!.changedAt).toLocaleDateString()}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {isCancelled && (
        <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive">
          <CancelledIcon className="h-5 w-5" />
          {STEP_LABELS[status]}
        </div>
      )}

      {history.some((h) => h.note) && (
        <div className="mt-6 space-y-2 border-t pt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Updates</p>
          {history
            .filter((h) => h.note)
            .map((h, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <p>
                  <span className="font-medium">{STEP_LABELS[h.status]}</span> — {h.note}{" "}
                  <span className="text-xs text-muted-foreground">({new Date(h.changedAt).toLocaleString()})</span>
                </p>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
