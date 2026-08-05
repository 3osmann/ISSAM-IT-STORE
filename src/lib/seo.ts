import type { Metadata } from "next";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const APP_NAME = process.env.APP_NAME || "ISSAM IT STORE";

export const DEFAULT_SEO = {
  title: `${APP_NAME} — Premium Tech & IT Store`,
  description:
    "Shop premium laptops, gaming PCs, smartphones, monitors and smart tech at ISSAM IT STORE. Official warranty, fast delivery, cash on delivery.",
};

/** Build dynamic page metadata. */
export function buildMetadata(overrides: Partial<Metadata> & { path?: string } = {}): Metadata {
  const title = overrides.title ? String(overrides.title) : DEFAULT_SEO.title;
  const description = overrides.description ? String(overrides.description) : DEFAULT_SEO.description;
  const path = overrides.path ?? "/";

  return {
    title,
    description,
    metadataBase: new URL(APP_URL),
    openGraph: {
      title,
      description,
      url: `${APP_URL}${path}`,
      siteName: APP_NAME,
      type: "website",
      images: [{ url: `${APP_URL}/og-image.png`, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${APP_URL}/og-image.png`],
    },
    robots: { index: true, follow: true },
    alternates: { canonical: `${APP_URL}${path}` },
    ...overrides,
  };
}

/** JSON-LD structured data helpers (SEO). */
export function jsonLdProduct(product: { name: string; description?: string | null; price: number; image?: string | null; rating?: number; ratingCount?: number; sku?: string | null; availability?: boolean }) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || undefined,
    sku: product.sku || undefined,
    image: product.image || undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: product.price,
      availability: `https://schema.org/${product.availability === false ? "OutOfStock" : "InStock"}`,
    },
    aggregateRating: product.rating
      ? { "@type": "AggregateRating", ratingValue: product.rating, ratingCount: product.ratingCount }
      : undefined,
  };
}

export function jsonLdOrganization() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: APP_NAME,
    url: APP_URL,
    logo: `${APP_URL}/logo.png`,
    sameAs: [],
  };
}

export function jsonLdBreadcrumb(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${APP_URL}${item.url}`,
    })),
  };
}

export { APP_URL, APP_NAME };
