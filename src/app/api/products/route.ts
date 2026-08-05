import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/products?q=&limit=&category=&brand=&page=&ids=
 * Lightweight product search (used by live search + infinite scroll + wishlist).
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const ids = searchParams.get("ids");
  const limit = Math.min(24, Number(searchParams.get("limit")) || 12);
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const category = searchParams.get("category");
  const brand = searchParams.get("brand");

  const where: Prisma.ProductWhereInput = { status: "ACTIVE" };
  if (ids) {
    where.id = { in: ids.split(",").filter(Boolean) };
  }
  if (q) where.OR = [
    { name: { contains: q, mode: "insensitive" } },
    { description: { contains: q, mode: "insensitive" } },
  ];
  if (category) where.category = { slug: category };
  if (brand) where.brand = { slug: brand };

  try {
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { soldCount: "desc" },
        select: {
          id: true,
          name: true,
          slug: true,
          shortDescription: true,
          price: true,
          compareAtPrice: true,
          stock: true,
          rating: true,
          ratingCount: true,
          brand: { select: { name: true } },
          images: { orderBy: { position: "asc" }, take: 1 },
          category: { select: { name: true } },
          attributes: { select: { name: true, value: true } },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      data: products.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        shortDescription: p.shortDescription,
        price: Number(p.price),
        compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
        stock: p.stock,
        rating: Number(p.rating),
        ratingCount: p.ratingCount,
        image: p.images[0]?.url ?? null,
        categoryName: p.category?.name ?? null,
        brandName: p.brand?.name ?? null,
        attributes: p.attributes,
      })),
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}
