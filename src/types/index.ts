import { ProductStatus, Role } from "@prisma/client";

export type Locale = "en" | "fr" | "ar";
export type Direction = "ltr" | "rtl";

/** Public product shape (matches server queries with decimal→number conversion). */
export type ProductSummary = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  price: number;
  compareAtPrice: number | null;
  flashDealPrice: number | null;
  flashDealEndsAt: Date | null;
  stock: number;
  rating: number;
  ratingCount: number;
  soldCount: number;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isFlashDeal: boolean;
  image: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  brandName: string | null;
  brandSlug: string | null;
};

export type CartLine = {
  productId: string;
  name: string;
  slug: string;
  image: string | null;
  price: number;
  compareAtPrice: number | null;
  quantity: number;
  stock: number;
  options?: Record<string, string>;
};

export type OrderTotals = {
  subtotal: number;
  discount: number;
  shippingCost: number;
  tax: number;
  total: number;
};

export type PricingContext = {
  currencyCode: string;
  locale: string;
};

/** Settings passed to the ThemeProvider. */
export type ClientThemeSettings = {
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

export type DashboardStat = {
  label: string;
  value: string | number;
  change: number;
  icon: string;
};

export type { Role };
