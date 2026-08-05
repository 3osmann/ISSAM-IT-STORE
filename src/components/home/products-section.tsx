import { ProductGrid } from "@/components/store/product-grid";
import { SectionHeading } from "@/components/store/section-heading";
import type { ProductSummary } from "@/types";

export function ProductsSection({
  products,
  title,
  subtitle,
  link,
  bg,
}: {
  products: ProductSummary[];
  title?: string;
  subtitle?: string;
  link?: string;
  bg?: boolean;
}) {
  if (products.length === 0) return null;
  return (
    <section className={bg ? "bg-muted/40 py-14" : "container-tight py-14"}>
      <div className={bg ? "container-tight" : ""}>
        <SectionHeading title={title || "Featured Products"} subtitle={subtitle} link={{ label: "View all", href: link || "/products" }} />
        <div className="mt-8">
          <ProductGrid products={products} />
        </div>
      </div>
    </section>
  );
}
