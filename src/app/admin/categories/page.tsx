import { prisma } from "@/lib/prisma";
import { CategoriesManager } from "@/components/admin/catalog/categories-manager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <CategoriesManager
      categories={categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        icon: c.icon,
        image: c.image,
        isFeatured: c.isFeatured,
        sortOrder: c.sortOrder,
        productCount: c._count.products,
      }))}
    />
  );
}
