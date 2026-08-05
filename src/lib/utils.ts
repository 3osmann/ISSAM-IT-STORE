import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes safely. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a numeric value into the store currency. */
export function formatCurrency(
  amount: number | string | null | undefined,
  currency = "USD",
  locale = "en-US"
): string {
  const value = Number(amount ?? 0);
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

/** Format a date with the given locale. */
export function formatDate(date: Date | string | number, locale = "en-US", options?: Intl.DateTimeFormatOptions): string {
  try {
    return new Intl.DateTimeFormat(locale, options ?? { dateStyle: "medium" }).format(new Date(date));
  } catch {
    return new Date(date).toLocaleDateString();
  }
}

/** Relative "time ago" string. */
export function timeAgo(date: Date | string | number, locale = "en-US"): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return rtf.format(seconds, "second");
}

/** Slugify a string. */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Generate a readable order number like ISSAM-2026-0001 */
export function generateOrderNumber(seq: number): string {
  const year = new Date().getFullYear();
  return `ISSAM-${year}-${String(seq).padStart(4, "0")}`;
}

/** Truncate text with ellipsis. */
export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length).trimEnd() + "…";
}

/** Split an array into chunks. */
export function chunk<T>(arr: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) => arr.slice(i * size, i * size + size));
}

/** Safe JSON parse. */
export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

/** Discount percentage between original and sale price. */
export function discountPercent(price: number, compareAtPrice?: number | null): number | null {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

/** Sleep helper for dev/demo. */
export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Get initials from a name. */
export function initials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Mask an email address. */
export function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  return `${name.slice(0, 2)}***@${domain}`;
}

/** Map an order status to a Badge variant. */
export function orderStatusBadge(status: string): "default" | "secondary" | "destructive" | "outline" | "success" {
  switch (status.toUpperCase()) {
    case "PENDING":
      return "secondary";
    case "CONFIRMED":
      return "default";
    case "PREPARING":
      return "default";
    case "SHIPPING":
      return "outline";
    case "DELIVERED":
      return "success";
    case "CANCELLED":
      return "destructive";
    case "REFUNDED":
      return "secondary";
    default:
      return "outline";
  }
}
