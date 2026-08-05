import Link from "next/link";
import { ProductGrid } from "@/components/store/product-grid";
import { SectionHeading } from "@/components/store/section-heading";
import { CountdownTimer } from "@/components/store/countdown-timer";
import { Reveal } from "@/components/motion/primitives";
import type { ProductSummary } from "@/types";

export function FlashDealsSection({ products, title, subtitle }: { products: ProductSummary[]; title?: string; subtitle?: string }) {
  if (products.length === 0) return null;
  const end = products[0].flashDealEndsAt;

  return (
    <section className="bg-gradient-to-br from-rose-500/10 via-background to-orange-500/10 py-14">
      <div className="container-tight">
        <Reveal>
          <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">{title || "Flash Deals"}</h2>
              <p className="mt-2 text-sm text-muted-foreground sm:text-base">{subtitle || "Limited time offers — grab them before they're gone"}</p>
            </div>
            {end && <CountdownTimer target={end} />}
          </div>
        </Reveal>
        <ProductGrid products={products} />
        <Reveal className="mt-8 text-center">
          <Link href="/products?deal=flash" className="text-sm font-semibold text-primary hover:text-accent">
            View all flash deals →
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
