import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ProductsTable } from "@/components/admin/products/products-table";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const sp = await searchParams;
  const where: Prisma.ProductWhereInput = {};
  if (sp.status && sp.status !== "ALL") where.status = sp.status as never;
  if (sp.q) {
    where.OR = [
      { name: { contains: sp.q, mode: "insensitive" as const } },
      { sku: { contains: sp.q, mode: "insensitive" as const } },
    ];
  }

  const [products, categories, brands] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        images: { orderBy: { position: "asc" }, take: 1 },
        category: { select: { name: true } },
        brand: { select: { name: true } },
        _count: { select: { orderItems: true } },
      },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <ProductsTable
      categories={categories}
      brands={brands}
      products={products.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        price: Number(p.price),
        compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
        stock: p.stock,
        status: p.status,
        image: p.images[0]?.url ?? null,
        categoryName: p.category?.name ?? null,
        brandName: p.brand?.name ?? null,
        soldCount: p.soldCount,
        isFeatured: p.isFeatured,
      }))}
    />
  );
}
