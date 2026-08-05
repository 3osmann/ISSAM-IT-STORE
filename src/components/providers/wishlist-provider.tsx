"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

type WishlistValue = {
  ids: string[];
  toggle: (productId: string) => void;
  has: (productId: string) => boolean;
  count: number;
};

const WishlistContext = createContext<WishlistValue | null>(null);
const KEY = "issam-wishlist";

export function WishlistProvider({ children }: { children: ReactNode }) {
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

  const value = useMemo<WishlistValue>(
    () => ({
      ids,
      toggle: (productId) =>
        setIds((prev) => {
          const has = prev.includes(productId);
          toast.success(has ? "Removed from wishlist" : "Added to wishlist");
          return has ? prev.filter((id) => id !== productId) : [...prev, productId];
        }),
      has: (productId) => ids.includes(productId),
      count: ids.length,
    }),
    [ids]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
