"use client";

import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Play, Sparkles, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useProductAnimation } from "@/hooks/useProductAnimation";
import { staggerContainerVariants, staggerItemVariants, springTransition } from "@/lib/animations/variants";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/providers/locale-provider";

type HeroData = {
  title?: string;
  subtitle?: string;
  image?: string;
  cta?: { label?: string; url?: string };
  secondaryCta?: { label?: string; url?: string };
};

const fallback = {
  title: "The Future of Technology",
  subtitle: "Premium laptops, gaming rigs and smart devices — engineered for those who demand the best.",
  image: null,
  cta: { label: "Shop Now", url: "/products" },
  secondaryCta: { label: "View Deals", url: "/products?deal=flash" },
};

export function HeroSection({ data, locale }: { data?: HeroData; locale: string }) {
  const { t } = useLocale();
  const { settings, reduced, features } = useProductAnimation();
  const hero = { ...fallback, ...(data || {}) };

  const container = staggerContainerVariants(settings, { reduced });
  const item = staggerItemVariants(settings, { reduced });

  return (
    <section className="relative overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/15 via-background to-accent/15" />
      <div className="absolute -left-32 top-0 -z-10 h-96 w-96 rounded-full bg-primary/20 blur-[120px]" />
      <div className="absolute -right-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-accent/20 blur-[120px]" />

      <div className="container-tight grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
        <motion.div variants={container} initial="hidden" animate="visible" className="text-center lg:text-start">
          <motion.div variants={item} className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border bg-background/60 px-4 py-1.5 text-xs font-semibold backdrop-blur lg:mx-0">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            {locale === "ar" ? "متجر التقنية رقم 1 في المنطقة" : locale === "fr" ? "La boutique tech #1 de la région" : "The #1 tech store in the region"}
            <BadgeCheck className="h-3.5 w-3.5 text-success" />
          </motion.div>

          <motion.h1 variants={item} className="font-heading text-4xl font-black leading-[1.1] tracking-tight sm:text-5xl xl:text-6xl">
            {hero.title}
            <span className="text-gradient block pt-2">Premium IT Store.</span>
          </motion.h1>

          <motion.p variants={item} className="mx-auto mt-6 max-w-xl text-base text-muted-foreground sm:text-lg lg:mx-0">
            {hero.subtitle}
          </motion.p>

          <motion.div variants={item} className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Link href={hero.cta?.url || "/products"}>
              <Button size="lg" className="gap-2">
                {hero.cta?.label || t("hero.cta")}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Button>
            </Link>
            <Link href={hero.secondaryCta?.url || "/products?deal=flash"}>
              <Button size="lg" variant="outline" className="gap-2">
                <Zap className="h-4 w-4 text-amber-500" />
                {hero.secondaryCta?.label || t("hero.secondary")}
              </Button>
            </Link>
          </motion.div>

          <motion.div variants={item} className="mt-10 flex items-center justify-center gap-8 lg:justify-start">
            {[
              { value: "50K+", label: "Happy customers" },
              { value: "500+", label: "Products" },
              { value: "24/7", label: "Support" },
            ].map((s) => (
              <div key={s.label}>
                <div className="font-heading text-2xl font-bold text-primary">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          initial={features.entrance ? { opacity: 0, scale: 0.92, rotate: reduced ? 0 : 2 } : false}
          animate={features.entrance ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
          transition={springTransition(settings, { reduced })}
          className="relative mx-auto w-full max-w-md lg:max-w-none"
        >
          <motion.div
            animate={
              features.floating || features.rotation
                ? { y: features.floating ? [0, -10, 0] : 0, rotateY: features.rotation ? [-4, 4, -4] : 0 }
                : undefined
            }
            transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
            style={{ transformStyle: "preserve-3d" }}
          >
          <div className="glass-card relative overflow-hidden rounded-3xl p-3">
            {hero.image ? (
              <Image
                src={hero.image}
                alt={hero.title || "Featured product"}
                width={800}
                height={600}
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            ) : (
              <div className="aspect-[4/3] w-full rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent" />
            )}

            {/* Floating badges */}
            <motion.div
              className="glass absolute left-4 top-4 flex items-center gap-2 rounded-2xl px-4 py-2 shadow-lg"
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            >
              <Zap className="h-5 w-5 text-amber-500" />
              <div>
                <div className="text-xs font-bold">Free Express</div>
                <div className="text-[10px] text-muted-foreground">On orders $100+</div>
              </div>
            </motion.div>

            <motion.div
              className="glass absolute bottom-4 right-4 flex items-center gap-2 rounded-2xl px-4 py-2 shadow-lg"
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
            >
              <Play className="h-5 w-5 text-success" />
              <div>
                <div className="text-xs font-bold">Official Warranty</div>
                <div className="text-[10px] text-muted-foreground">Up to 2 years</div>
              </div>
            </motion.div>
          </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Fade to next section */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-background" />
    </section>
  );
}
