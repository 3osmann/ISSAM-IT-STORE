import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getProductSummaries } from "@/services/product-service";
import { ProductFilters, SortAndView } from "@/components/store/product-filters";
import { ProductGrid, ProductGridSkeleton } from "@/components/store/product-grid";
import { ProductListCard } from "@/components/store/product-list-card";
import { Pagination } from "@/components/store/pagination";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { EmptyState } from "@/components/store/empty-state";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Shop All Products",
  description: "Browse our full catalog of premium laptops, gaming PCs, smartphones, monitors and smart tech.",
};

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;

  const [categories, brands, priceRange] = await Promise.all([
    prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    prisma.brand.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    prisma.product.aggregate({ _min: { price: true }, _max: { price: true }, where: { status: "ACTIVE" } }),
  ]);

  const minPrice = Math.floor(Number(priceRange._min.price || 0) / 10) * 10;
  const maxPrice = Math.ceil(Number(priceRange._max.price || 1000) / 10) * 10;

  const activeCategory = categories.find((c) => c.slug === params.category);
  const page = Number(params.page) || 1;

  return (
    <div className="container-tight py-8">
      <Breadcrumbs items={[{ label: "Products", href: "/products" }, ...(activeCategory ? [{ label: activeCategory.name }] : [])]} />

      <div className="mt-4 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight">
            {activeCategory ? activeCategory.name : "All Products"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {activeCategory?.description || "Hand-picked premium technology for every need."}
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <ProductFilters categories={categories} brands={brands} minPrice={minPrice} maxPrice={maxPrice} />

        <div>
          <Suspense
            fallback={
              <>
                <div className="mb-4 h-9 animate-pulse rounded-lg bg-muted" />
                <ProductGridSkeleton count={8} />
              </>
            }
          >
            <ProductsResult params={params} page={page} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function ProductsResult({ params, page }: { params: Record<string, string | undefined>; page: number }) {
  const { products, total, pages } = await getProductSummaries({
    category: params.category,
    brand: params.brand,
    q: params.q,
    deal: params.deal,
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    rating: params.rating ? Number(params.rating) : undefined,
    inStock: params.inStock === "1",
    sort: params.sort,
    page,
    limit: 12,
  });

  const baseUrl = `/products?${new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined).map(([k, v]) => [k, v!] as [string, string])
  ).toString()}`;

  return (
    <>
      <SortAndView total={total} />
      <div className="mt-5">
        {products.length === 0 ? (
          <EmptyState title="No products found" hint="Try adjusting your filters or search term." />
        ) : params.view === "list" ? (
          <div className="space-y-4">
            {products.map((p) => (
              <ProductListCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <ProductGrid products={products} />
        )}
      </div>
      <Pagination page={page} pages={pages} baseUrl={baseUrl} />
    </>
  );
}
