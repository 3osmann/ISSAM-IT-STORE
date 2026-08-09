import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, brands, posts, pages] = await Promise.all([
    prisma.product.findMany({
      where: { status: "ACTIVE" },
      select: { slug: true, updatedAt: true },
    }),
    prisma.category.findMany({ select: { slug: true } }),
    prisma.brand.findMany({ select: { slug: true } }),
    prisma.blogPost.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    prisma.page.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
  ]);

  const now = new Date();
  const statics: MetadataRoute.Sitemap = [
    { url: APP_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${APP_URL}/products`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${APP_URL}/cart`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${APP_URL}/wishlist`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${APP_URL}/compare`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${APP_URL}/order-tracking`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${APP_URL}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${APP_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${APP_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${APP_URL}/services`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${APP_URL}/auth/login`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${APP_URL}/auth/register`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];

  return [
    ...statics,
    ...products.map((p) => ({
      url: `${APP_URL}/product/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...categories.map((c) => ({
      url: `${APP_URL}/products?category=${c.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...brands.map((b) => ({
      url: `${APP_URL}/products?brand=${b.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...posts.map((p) => ({
      url: `${APP_URL}/blog/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...pages.map((p) => ({
      url: `${APP_URL}/pages/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
  ];
}
