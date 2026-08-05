"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function getRemaining(target: string | number | Date) {
  const diff = Math.max(0, new Date(target).getTime() - Date.now());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return { d, h, m, s, done: diff === 0 };
}

export function CountdownTimer({ target, className }: { target: string | number | Date; className?: string }) {
  const [time, setTime] = useState(() => getRemaining(target));

  useEffect(() => {
    const id = setInterval(() => setTime(getRemaining(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (time.done) return null;

  const pad = (n: number) => String(n).padStart(2, "0");
  const cells = [
    { label: "Days", value: pad(time.d) },
    { label: "Hrs", value: pad(time.h) },
    { label: "Min", value: pad(time.m) },
    { label: "Sec", value: pad(time.s) },
  ];

  return (
    <div className={cn("flex items-center gap-1.5", className)} dir="ltr">
      {cells.map((c, i) => (
        <div key={c.label} className="flex items-center gap-1.5">
          <div className="flex flex-col items-center rounded-lg bg-foreground/95 px-2 py-1.5">
            <span className="text-sm font-bold tabular-nums text-background sm:text-base">{c.value}</span>
            <span className="text-[9px] uppercase text-muted-foreground">{c.label}</span>
          </div>
          {i < cells.length - 1 && <span className="text-sm font-bold text-primary">:</span>}
        </div>
      ))}
    </div>
  );
}
