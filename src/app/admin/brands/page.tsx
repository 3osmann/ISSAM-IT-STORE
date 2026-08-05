import { prisma } from "@/lib/prisma";
import { BrandsManager } from "@/components/admin/catalog/brands-manager";

export const dynamic = "force-dynamic";

export default async function AdminBrandsPage() {
  const brands = await prisma.brand.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <BrandsManager
      brands={brands.map((b) => ({
        id: b.id,
        name: b.name,
        slug: b.slug,
        logo: b.logo,
        description: b.description,
        isFeatured: b.isFeatured,
        productCount: b._count.products,
      }))}
    />
  );
}
