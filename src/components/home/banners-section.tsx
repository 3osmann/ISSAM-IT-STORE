import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/primitives";

type Banner = { title?: string; subtitle?: string; url?: string; image?: string };

export function BannersSection({ banners }: { banners?: Banner[] }) {
  const defaults: Banner[] = [
    { title: "Gaming Week", subtitle: "Up to 20% off gaming gear", url: "/products?category=gaming", image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?q=80&w=1200&auto=format&fit=crop" },
    { title: "MacBook Deals", subtitle: "Trade-in & save up to $300", url: "/products?category=laptops", image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=1200&auto=format&fit=crop" },
  ];
  const items = banners && banners.length > 0 ? banners : defaults;

  return (
    <section className="container-tight py-6">
      <div className="grid gap-4 md:grid-cols-2">
        {items.slice(0, 2).map((b, i) => (
          <Reveal key={i} delay={i * 0.1}>
            <Link href={b.url || "/products"} className="group relative block h-52 overflow-hidden rounded-3xl shadow-soft sm:h-60">
              {b.image ? (
                <Image src={b.image} alt={b.title || "Promotion"} fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-primary to-accent" />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-center p-7">
                <h3 className="font-heading text-2xl font-bold text-white sm:text-3xl">{b.title}</h3>
                <p className="mt-2 max-w-xs text-sm text-white/80">{b.subtitle}</p>
                <span className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-foreground transition-transform group-hover:translate-x-1">
                  Shop now <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
