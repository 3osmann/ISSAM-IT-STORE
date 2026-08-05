import Image from "next/image";
import Link from "next/link";
import { Interactive, Reveal } from "@/components/motion/primitives";
import { SectionHeading } from "@/components/store/section-heading";

type Brand = { name: string; slug: string; logo: string | null };

export function BrandsSection({ brands, title, subtitle }: { brands: Brand[]; title?: string; subtitle?: string }) {
  if (brands.length === 0) return null;
  return (
    <section className="container-tight py-14">
      <SectionHeading title={title || "Trusted Brands"} subtitle={subtitle} />
      <Reveal className="mt-8">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {brands.map((brand) => (
            <Interactive key={brand.slug} className="h-full">
              <Link
                href={`/products?brand=${brand.slug}`}
                className="flex h-20 items-center justify-center rounded-2xl border bg-card p-4 shadow-soft transition-all hover:border-primary hover:shadow-card-hover"
              >
                {brand.logo ? (
                  <Image src={brand.logo} alt={brand.name} width={90} height={36} className="max-h-9 w-auto opacity-70 grayscale transition-all hover:opacity-100 hover:grayscale-0" />
                ) : (
                  <span className="font-heading font-bold text-muted-foreground">{brand.name}</span>
                )}
              </Link>
            </Interactive>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
