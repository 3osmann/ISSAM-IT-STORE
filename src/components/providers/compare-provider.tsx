"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

type CompareValue = {
  ids: string[];
  toggle: (productId: string) => void;
  has: (productId: string) => boolean;
  count: number;
};

const CompareContext = createContext<CompareValue | null>(null);
const KEY = "issam-compare";
const MAX = 4;

export function CompareProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      setIds(JSON.parse(localStorage.getItem(KEY) || "[]"));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      /* ignore */
    }
  }, [ids]);

  const value = useMemo<CompareValue>(
    () => ({
      ids,
      toggle: (productId) =>
        setIds((prev) => {
          if (prev.includes(productId)) {
            toast.success("Removed from compare");
            return prev.filter((id) => id !== productId);
          }
          if (prev.length >= MAX) {
            toast.error(`You can compare up to ${MAX} products`);
            return prev;
          }
          toast.success("Added to compare");
          return [...prev, productId];
        }),
      has: (productId) => ids.includes(productId),
      count: ids.length,
    }),
    [ids]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used within CompareProvider");
  return ctx;
}
