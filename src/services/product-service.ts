import { Prisma, type PrismaClient } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { ProductSummary } from "@/types";

/**
 * Product service — repository-style queries with Decimal → number conversion.
 * Used by server components, API routes and actions.
 */

const summarySelect = {
  id: true,
  name: true,
  slug: true,
  shortDescription: true,
  price: true,
  compareAtPrice: true,
  flashDealPrice: true,
  flashDealEndsAt: true,
  stock: true,
  rating: true,
  ratingCount: true,
  soldCount: true,
  isFeatured: true,
  isBestSeller: true,
  isNewArrival: true,
  isFlashDeal: true,
  images: { orderBy: { position: "asc" as const }, take: 1 },
  category: { select: { slug: true, name: true } },
  brand: { select: { slug: true, name: true } },
} satisfies Prisma.ProductSelect;

type SummaryRow = Prisma.ProductGetPayload<{ select: typeof summarySelect }>;

function toSummary(p: SummaryRow): ProductSummary {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    shortDescription: p.shortDescription,
    price: Number(p.price),
    compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
    flashDealPrice: p.flashDealPrice ? Number(p.flashDealPrice) : null,
    flashDealEndsAt: p.flashDealEndsAt,
    stock: p.stock,
    rating: Number(p.rating),
    ratingCount: p.ratingCount,
    soldCount: p.soldCount,
    isFeatured: p.isFeatured,
    isBestSeller: p.isBestSeller,
    isNewArrival: p.isNewArrival,
    isFlashDeal: p.isFlashDeal,
    image: p.images[0]?.url ?? null,
    categorySlug: p.category?.slug ?? null,
    categoryName: p.category?.name ?? null,
    brandName: p.brand?.name ?? null,
    brandSlug: p.brand?.slug ?? null,
  };
}

const active = { status: "ACTIVE" as const };

export async function getProductSummaries(params: {
  category?: string | null;
  brand?: string | null;
  q?: string | null;
  deal?: string | null;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  inStock?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}): Promise<{ products: ProductSummary[]; total: number; pages: number }> {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(48, params.limit ?? 12);
  const skip = (page - 1) * limit;

  const where: Prisma.ProductWhereInput = { status: "ACTIVE" };

  if (params.category) {
    where.category = {
      OR: [{ slug: params.category }, { parent: { slug: params.category } }],
    };
  }
  if (params.brand) where.brand = { slug: params.brand };
  if (params.deal === "flash") {
    where.isFlashDeal = true;
    where.flashDealPrice = { not: null };
    where.flashDealEndsAt = { gt: new Date() };
  }
  if (params.deal === "featured") where.isFeatured = true;
  if (params.deal === "best") where.isBestSeller = true;
  if (params.deal === "new") where.isNewArrival = true;
  if (params.q) {
    where.OR = [
      { name: { contains: params.q, mode: "insensitive" } },
      { description: { contains: params.q, mode: "insensitive" } },
    ];
  }
  if (params.minPrice != null || params.maxPrice != null) {
    where.price = {};
    if (params.minPrice != null) where.price.gte = params.minPrice;
    if (params.maxPrice != null) where.price.lte = params.maxPrice;
  }
  if (params.rating) where.rating = { gte: params.rating };
  if (params.inStock) where.stock = { gt: 0 };

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    params.sort === "price-asc"
      ? { price: "asc" }
      : params.sort === "price-desc"
        ? { price: "desc" }
        : params.sort === "rating"
          ? { rating: "desc" }
          : params.sort === "sold"
            ? { soldCount: "desc" }
            : params.sort === "newest"
              ? { createdAt: "desc" }
              : { createdAt: "desc" };

  const [rows, total] = await Promise.all([
    prisma.product.findMany({ where, select: summarySelect, orderBy, skip, take: limit }),
    prisma.product.count({ where }),
  ]);

  return { products: rows.map(toSummary), total, pages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getHomeProducts(): Promise<{
  featured: ProductSummary[];
  bestSellers: ProductSummary[];
  newArrivals: ProductSummary[];
  flashDeals: ProductSummary[];
}> {
  const [featured, bestSellers, newArrivals, flashDeals] = await Promise.all([
    prisma.product.findMany({ where: { ...active, isFeatured: true }, select: summarySelect, take: 8, orderBy: { soldCount: "desc" } }),
    prisma.product.findMany({ where: { ...active, isBestSeller: true }, select: summarySelect, take: 8, orderBy: { soldCount: "desc" } }),
    prisma.product.findMany({ where: { ...active, isNewArrival: true }, select: summarySelect, take: 8, orderBy: { createdAt: "desc" } }),
    prisma.product.findMany({
      where: { ...active, isFlashDeal: true, flashDealPrice: { not: null }, flashDealEndsAt: { gt: new Date() } },
      select: summarySelect,
      take: 8,
      orderBy: { soldCount: "desc" },
    }),
  ]);

  return {
    featured: featured.map(toSummary),
    bestSellers: bestSellers.map(toSummary),
    newArrivals: newArrivals.map(toSummary),
    flashDeals: flashDeals.map(toSummary),
  };
}

/** Full product detail for the product page. */
export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    where: { slug, status: "ACTIVE" },
    include: {
      images: { orderBy: { position: "asc" } },
      variants: true,
      category: true,
      brand: true,
      reviews: {
        where: { status: "APPROVED" },
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });
  if (!product) return null;

  const related = product.categoryId
    ? await prisma.product.findMany({
        where: { status: "ACTIVE", categoryId: product.categoryId, id: { not: product.id } },
        select: summarySelect,
        take: 4,
      })
    : [];

  // Increment view count (fire and forget)
  prisma.product.update({ where: { id: product.id }, data: { views: { increment: 1 } } }).catch(() => {});

  return {
    ...product,
    price: Number(product.price),
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
    cost: product.cost ? Number(product.cost) : null,
    flashDealPrice: product.flashDealPrice ? Number(product.flashDealPrice) : null,
    weight: product.weight ? Number(product.weight) : null,
    related: related.map(toSummary),
  };
}

export async function getProductsByIds(ids: string[]): Promise<ProductSummary[]> {
  if (ids.length === 0) return [];
  const rows = await prisma.product.findMany({ where: { id: { in: ids } }, select: summarySelect });
  const map = new Map(rows.map((r) => [r.id, r]));
  return ids
    .map((id) => map.get(id))
    .filter((r): r is NonNullable<typeof r> => r != null)
    .map(toSummary);
}
