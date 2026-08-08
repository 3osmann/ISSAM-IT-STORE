"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type PublicSettings = {
  shipping?: { enabled?: boolean; methods?: { name: string; price: number; eta: string }[]; freeShippingAbove?: number };
  taxes?: { enabled?: boolean; rate?: number; label?: string };
  currency?: { code: string; symbol: string; position: "before" | "after" };
  payment?: { cod?: boolean; stripe?: boolean; methods?: string[] };
  social?: { facebook?: string; instagram?: string; twitter?: string; tiktok?: string; youtube?: string };
  contact?: { email?: string; phone?: string; whatsapp?: string; address?: string; mapUrl?: string };
  store?: { lowStockThreshold?: number; maxCompare?: number; reviewsEnabled?: boolean; autoApproveReviews?: boolean };
};

const SettingsContext = createContext<{ settings: PublicSettings | null }>({ settings: null });

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<PublicSettings | null>(null);

  useEffect(() => {
    fetch("/api/settings/public")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setSettings(data?.settings ?? null))
      .catch(() => setSettings(null));
  }, []);

  return <SettingsContext.Provider value={{ settings }}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
