import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/products/product-form";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories, brands] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { position: "asc" }, select: { url: true } },
        attributes: { select: { name: true, value: true } },
      },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();

  return (
    <ProductForm
      categories={categories}
      brands={brands}
      initial={{
        id: product.id,
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        price: Number(product.price),
        compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
        cost: product.cost ? Number(product.cost) : null,
        stock: product.stock,
        lowStockThreshold: product.lowStockThreshold ?? 5,
        shortDescription: product.shortDescription,
        description: product.description,
        warranty: product.warranty,
        status: product.status,
        isFeatured: product.isFeatured,
        isBestSeller: product.isBestSeller,
        isNewArrival: product.isNewArrival,
        isFlashDeal: product.isFlashDeal,
        flashDealPrice: product.flashDealPrice ? Number(product.flashDealPrice) : null,
        categoryId: product.categoryId,
        brandId: product.brandId,
        seoTitle: product.seoTitle,
        seoDescription: product.seoDescription,
        images: product.images.map((i) => ({ url: i.url })),
        attributes: product.attributes.map((a) => ({ name: a.name, value: a.value })),
      }}
    />
  );
}
