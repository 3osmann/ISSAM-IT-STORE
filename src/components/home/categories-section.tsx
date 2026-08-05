import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/store/section-heading";
import { Interactive } from "@/components/motion/primitives";

type Category = { name: string; slug: string; image: string | null; icon: string | null };

export function CategoriesSection({ categories, title, subtitle }: { categories: Category[]; title?: string; subtitle?: string }) {
  if (categories.length === 0) return null;
  return (
    <section className="container-tight py-14">
      <SectionHeading title={title || "Shop by Category"} subtitle={subtitle} link={{ label: "All products", href: "/products" }} />
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
        {categories.map((cat, i) => (
          <Interactive key={cat.slug} className="h-full">
            <Link
              href={`/products?category=${cat.slug}`}
              className="group flex h-full flex-col items-center gap-3 rounded-2xl border bg-card p-4 text-center shadow-soft transition-all hover:border-primary hover:shadow-card-hover"
            >
              <div className="relative h-20 w-20 overflow-hidden rounded-xl bg-muted">
                {cat.image ? (
                  <Image src={cat.image} alt={cat.name} fill sizes="80px" className="object-cover transition-transform duration-500 group-hover:scale-110" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-3xl">{cat.icon || "📦"}</span>
                )}
              </div>
              <span className="text-sm font-medium transition-colors group-hover:text-primary">{cat.name}</span>
            </Link>
          </Interactive>
        ))}
      </div>
    </section>
  );
}
