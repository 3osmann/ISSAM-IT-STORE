"use client";

import { useEffect } from "react";
import type { ClientThemeSettings } from "@/types";

/** Convert a hex color to an HSL string "h s% l%". */
function hexToHsl(hex: string): string {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const num = parseInt(h, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  let l = (max + min) / 2;
  let s = 0;
  let hue = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn: hue = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60; break;
      case gn: hue = ((bn - rn) / d + 2) * 60; break;
      default: hue = ((rn - gn) / d + 4) * 60; break;
    }
  }
  return `${Math.round(hue)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

function darkenHex(hex: string, amount: number): string {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const num = parseInt(h, 16);
  const r = Math.max(0, Math.min(255, Math.round(((num >> 16) & 255) * amount)));
  const g = Math.max(0, Math.min(255, Math.round(((num >> 8) & 255) * amount)));
  const b = Math.max(0, Math.min(255, Math.round((num & 255) * amount)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/**
 * Applies admin-customized theme (colors, radius, scale) as CSS variables.
 * The storefront and admin panel both consume these via the Tailwind theme.
 */
export function ThemeSettingsProvider({ settings }: { settings: ClientThemeSettings }) {
  useEffect(() => {
    const root = document.documentElement;
    const isDark = root.classList.contains("dark");

    const primary = isDark ? darkenHex(settings.primary, 0.85) : settings.primary;
    const bg = isDark ? darkenHex(settings.background, 0.12) : settings.background;
    const card = isDark ? darkenHex(settings.card, 0.16) : settings.card;
    const fg = isDark ? "#f8fafc" : settings.foreground;

    root.style.setProperty("--primary", hexToHsl(primary));
    root.style.setProperty("--primary-foreground", hexToHsl("#ffffff"));
    root.style.setProperty("--secondary", hexToHsl(settings.secondary));
    root.style.setProperty("--accent", hexToHsl(settings.accent));
    root.style.setProperty("--background", hexToHsl(bg));
    root.style.setProperty("--card", hexToHsl(card));
    root.style.setProperty("--foreground", hexToHsl(fg));
    root.style.setProperty("--brand", hexToHsl(settings.primary));
    root.style.setProperty("--brand-foreground", hexToHsl("#ffffff"));
    root.style.setProperty("--radius", `${settings.radius}px`);
    root.style.setProperty("--font-sans", settings.fontSans || "Inter");
    root.style.setProperty("--font-heading", settings.fontHeading || "Sora");
    root.style.fontSize = `${(settings.fontScale || 100) / 100}rem`;
  }, [settings]);

  return null;
}
