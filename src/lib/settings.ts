import { prisma } from "@/lib/prisma";
import { cache } from "react";

/**
 * Site settings service — every value is editable from the admin panel.
 * Reads from the `Setting` table (key/value JSON) with sensible defaults.
 */

export type ThemeSettings = {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  card: string;
  foreground: string;
  textColor: string;
  headingColor: string;
  buttonColor: string;
  buttonHover: string;
  radius: number;
  fontSans: string;
  fontHeading: string;
  fontScale: number;
  headingScale: number;
};

export type SiteSettings = {
  name: string;
  tagline: string;
  logo: string | null;
  logoDark: string | null;
  favicon: string | null;
  description: string;
};

export type ShippingMethod = { name: string; price: number; eta: string };

export type ServicesMediaItem = {
  id: string;
  type: "image" | "video";
  url: string;
  title: string;
  caption?: string;
  isActive: boolean;
  sortOrder: number;
};

export type ServicesMediaSettings = {
  enabled: boolean;
  items: ServicesMediaItem[];
};

const DEFAULT_SETTINGS: Record<string, unknown> = {
  site: {
    name: "ISSAM IT STORE",
    tagline: "Premium Technology, Delivered",
    logo: null,
    logoDark: null,
    favicon: null,
    description: "Premium eCommerce platform for cutting-edge IT, laptops, gaming gear and smart technology.",
  },
  seo: {
    metaTitle: "ISSAM IT STORE — Premium Tech & IT Store",
    metaDescription: "Shop premium laptops, gaming PCs, smartphones, monitors and smart tech.",
    ogImage: null,
  },
  theme: {
    primary: "#2563eb",
    secondary: "#7c3aed",
    accent: "#06b6d4",
    background: "#ffffff",
    card: "#ffffff",
    foreground: "#0f172a",
    textColor: "#0f172a",
    headingColor: "#0f172a",
    buttonColor: "#2563eb",
    buttonHover: "#1d4ed8",
    radius: 14,
    fontSans: "Inter",
    fontHeading: "Sora",
    fontScale: 100,
    headingScale: 110,
  },
  header: { sticky: true, announcementEnabled: true },
  footer: {
    about: "Your premium destination for the latest tech.",
    copyright: `© ${new Date().getFullYear()} ISSAM IT STORE. All rights reserved.`,
  },
  contact: { email: "support@issamitstore.com", phone: "+212 600 000 000", whatsapp: "+212600000000", address: "12 Tech Avenue, Gueliz, Marrakech, Morocco", mapUrl: "" },
  currency: { code: "USD", symbol: "$", position: "before" },
  taxes: { enabled: true, rate: 20, label: "VAT" },
  shipping: {
    enabled: true,
    methods: [
      { name: "Standard Delivery", price: 5, eta: "3-5 days" },
      { name: "Express Delivery", price: 12, eta: "24h" },
      { name: "Free Pickup", price: 0, eta: "Same day" },
    ] as ShippingMethod[],
    freeShippingAbove: 100,
  },
  payment: { cod: true, stripe: false, methods: ["cod"] },
  social: { facebook: "", instagram: "", twitter: "", tiktok: "", youtube: "" },
  whatsapp: { enabled: false, number: "+212600000000", message: "Hello! I have a question about an order at ISSAM IT STORE." },
  localization: { locales: ["en", "fr", "ar"], defaultLocale: "en", defaultDirection: "ltr" },
  maintenance: { enabled: false, message: "We'll be right back." },
  store: { lowStockThreshold: 5, maxCompare: 4, reviewsEnabled: true, autoApproveReviews: false },
  servicesMedia: {
    enabled: true,
    items: [
      { id: "demo-web", type: "image", url: "/examples/web-app.svg", title: "Modern Website", caption: "React · Next.js · Responsive", isActive: true, sortOrder: 0 },
      { id: "demo-mobile", type: "image", url: "/examples/mobile-app.svg", title: "Mobile App", caption: "Flutter · React Native · iOS & Android", isActive: true, sortOrder: 1 },
      { id: "demo-ecommerce", type: "image", url: "/examples/ecommerce.svg", title: "E-commerce Store", caption: "Payments · Orders · Inventory", isActive: true, sortOrder: 2 },
      { id: "demo-video", type: "video", url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", title: "App Demo", caption: "Sample video — replace with your own showreel", isActive: true, sortOrder: 3 },
    ] as ServicesMediaItem[],
  } satisfies ServicesMediaSettings,
};

async function readAll(): Promise<Record<string, unknown>> {
  const rows = await prisma.setting.findMany();
  const map: Record<string, unknown> = {};
  for (const row of rows) map[row.key] = row.value ?? null;
  return map;
}

/** Fetch all settings merged with defaults (memoized per request). */
export const getSettings = cache(async (): Promise<Record<string, unknown>> => {
  const db = await readAll();
  return { ...DEFAULT_SETTINGS, ...db };
});

/** Typed accessor with a fallback default. */
export async function getSetting<T>(key: string): Promise<T> {
  const all = await getSettings();
  return (all[key] ?? DEFAULT_SETTINGS[key]) as T;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return getSetting<SiteSettings>("site");
}

export async function getThemeSettings(): Promise<ThemeSettings> {
  return getSetting<ThemeSettings>("theme");
}

export async function getShippingMethods(): Promise<ShippingMethod[]> {
  const shipping = await getSetting<{ enabled: boolean; methods: ShippingMethod[]; freeShippingAbove: number }>("shipping");
  return shipping.methods ?? [];
}

/** Update a single setting key. */
export async function updateSetting(key: string, value: unknown): Promise<void> {
  await prisma.setting.upsert({
    where: { key },
    update: { value: value as never },
    create: { key, value: value as never },
  });
}
