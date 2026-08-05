import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getProductBySlug } from "@/services/product-service";
import { prisma } from "@/lib/prisma";
import { buildMetadata, jsonLdProduct, jsonLdBreadcrumb } from "@/lib/seo";
import { ProductGallery } from "@/components/store/product-gallery";
import { ProductBuyBox } from "@/components/store/product-buy-box";
import { ProductTabs } from "@/components/store/product-tabs";
import { ProductGrid } from "@/components/store/product-grid";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { Price } from "@/components/store/price";
import { SectionHeading } from "@/components/store/section-heading";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findFirst({ where: { slug, status: "ACTIVE" } });
  if (!product) return { title: "Product Not Found" };
  return buildMetadata({
    title: product.seoTitle || product.name,
    description: product.seoDescription || product.shortDescription || product.name,
    path: `/product/${slug}`,
  });
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const jsonLd = jsonLdProduct({
    name: product.name,
    description: product.description,
    price: product.price,
    image: product.images[0]?.url,
    rating: Number(product.rating),
    ratingCount: product.ratingCount,
    sku: product.sku,
    availability: product.stock > 0,
  });

  return (
    <div className="container-tight py-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb([{ name: "Home", url: "/" }, { name: product.category?.name || "Products", url: product.category ? `/products?category=${product.category.slug}` : "/products" }, { name: product.name, url: `/product/${product.slug}` }])) }} />

      <Breadcrumbs
        items={[
          { label: "Products", href: "/products" },
          ...(product.category ? [{ label: product.category.name, href: `/products?category=${product.category.slug}` }] : []),
          { label: product.name },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <ProductGallery images={product.images.map((i) => ({ url: i.url, alt: i.alt }))} name={product.name} />

        <div>
          <ProductBuyBox
            product={{
              id: product.id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              compareAtPrice: product.compareAtPrice,
              flashDealPrice: product.flashDealPrice,
              flashDealEndsAt: product.flashDealEndsAt,
              stock: product.stock,
              rating: Number(product.rating),
              ratingCount: product.ratingCount,
              soldCount: product.soldCount,
              sku: product.sku,
              brand: product.brand?.name || null,
              warranty: product.warranty,
              image: product.images[0]?.url || null,
              variants: product.variants.map((v) => ({ id: v.id, name: v.name, price: v.price ? Number(v.price) : undefined })),
            }}
          />
        </div>
      </div>

      <div className="mt-12">
        <ProductTabs
          description={product.description}
          shortDescription={product.shortDescription}
          reviews={product.reviews.map((r) => ({
            id: r.id,
            rating: r.rating,
            title: r.title,
            comment: r.comment,
            userName: r.user.name,
            createdAt: r.createdAt,
            isVerified: r.isVerified,
          }))}
          rating={Number(product.rating)}
          ratingCount={product.ratingCount}
          productId={product.id}
          productName={product.name}
        />
      </div>

      {product.related.length > 0 && (
        <div className="mt-14">
          <SectionHeading title="You May Also Like" />
          <div className="mt-6">
            <ProductGrid products={product.related} />
          </div>
        </div>
      )}

      <div className="mt-6 rounded-2xl border bg-muted/40 p-5 text-center text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{product.name}</span> · <Price price={product.price} compareAtPrice={product.compareAtPrice} /> ·{" "}
        <Link href="/products" className="text-primary hover:underline">Shop more</Link>
      </div>
    </div>
  );
}
