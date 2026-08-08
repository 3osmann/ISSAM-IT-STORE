"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useProductAnimation } from "@/hooks/useProductAnimation";
import { useCart } from "@/components/providers/cart-provider";
import { useT } from "@/components/providers/locale-provider";
import { Rating } from "@/components/store/rating";
import { AnimatedPrice } from "@/components/animations/animated-price";
import type { ProductSummary } from "@/types";
import { cn } from "@/lib/utils";

/**
 * Animated product carousel for hero / featured sections.
 * Slides exit and enter horizontally (AnimatePresence), the product image
 * moves independently from the text which animates on a slight delay.
 */
export function ProductCarousel({ products, autoPlay = 6000, className }: { products: ProductSummary[]; autoPlay?: number; className?: string }) {
  const { features, reduced } = useProductAnimation();
  const { addItem } = useCart();
  const t = useT();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);

  const count = products.length;
  const active = products[Math.min(index, count - 1)];

  const go = useCallback(
    (next: number) => {
      if (count === 0) return;
      setDir(next > index ? 1 : -1);
      setIndex((next + count) % count);
    },
    [count, index]
  );

  useEffect(() => {
    if (!features.carousel || paused || count < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), autoPlay);
    return () => clearInterval(id);
  }, [count, paused, autoPlay, features.carousel]);

  if (count === 0) return null;

  if (!features.carousel) {
    return (
      <div className={cn("relative overflow-hidden rounded-3xl border bg-card", className)}>
        <CarouselSlide product={active} index={0} textDelay={0} static />
      </div>
    );
  }

  return (
    <div
      className={cn("relative overflow-hidden rounded-3xl border bg-card", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active.id}
          initial={{ x: dir * 90, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -dir * 90, opacity: 0 }}
          transition={{ duration: reduced ? 0.2 : 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <CarouselSlide product={active} index={index} textDelay={reduced ? 0 : 0.12} />
        </motion.div>
      </AnimatePresence>

      {count > 1 && (
        <>
          <button
            onClick={() => go(index - 1)}
            aria-label="Previous product"
            className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/80 shadow backdrop-blur transition-transform hover:scale-110"
          >
            <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
          </button>
          <button
            onClick={() => go(index + 1)}
            aria-label="Next product"
            className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/80 shadow backdrop-blur transition-transform hover:scale-110"
          >
            <ChevronRight className="h-5 w-5 rtl:rotate-180" />
          </button>

          <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
            {products.map((p, i) => (
              <button
                key={p.id}
                onClick={() => go(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === index ? "w-6 bg-primary" : "w-1.5 bg-muted-foreground/40 hover:bg-muted-foreground/70"
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function CarouselSlide({ product, index, textDelay, static: isStatic }: { product: ProductSummary; index: number; textDelay: number; static?: boolean }) {
  const { features } = useProductAnimation();
  const { addItem } = useCart();
  const t = useT();
  const salePrice = product.flashDealPrice ?? Number(product.price);
  const outOfStock = product.stock <= 0;

  return (
    <div className="grid items-center gap-0 sm:grid-cols-2">
      <motion.div
        className="relative aspect-square overflow-hidden bg-muted"
        initial={isStatic ? false : { x: -30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: isStatic ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <Image src={product.image || "/placeholder.png"} alt={product.name} fill priority sizes="(max-width:640px) 100vw, 50vw" className="object-cover" />
        {product.flashDealPrice && (
          <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 px-2.5 py-1 text-xs font-bold text-white shadow-lg">
            {t("common.flashDeal")}
          </span>
        )}
      </motion.div>

      <motion.div
        className="flex flex-col gap-3 p-6 sm:p-8"
        initial={isStatic ? false : { y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: isStatic ? 0 : 0.5, delay: textDelay, ease: [0.22, 1, 0.36, 1] }}
      >
        {product.brandName && <p className="text-xs font-semibold uppercase tracking-wide text-primary">{product.brandName}</p>}
        <h3 className="font-heading text-xl font-bold leading-tight sm:text-2xl">{product.name}</h3>
        <div className="flex items-center gap-2">
          <Rating value={product.rating} count={product.ratingCount} size={13} />
          {features.price ? (
            <AnimatedPrice price={product.price} compareAtPrice={product.compareAtPrice ? Number(product.compareAtPrice) : null} flashPrice={product.flashDealPrice ? Number(product.flashDealPrice) : null} />
          ) : (
            <span className="font-bold text-primary">{salePrice} USD</span>
          )}
        </div>
        {product.shortDescription && <p className="line-clamp-3 text-sm text-muted-foreground">{product.shortDescription}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <Link
            href={`/product/${product.slug}`}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            View Product
          </Link>
          {!outOfStock && (
            <button
              onClick={() => addItem({ productId: product.id, name: product.name, slug: product.slug, image: product.image, price: Number(product.price), compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null, stock: product.stock })}
              className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
            >
              <ShoppingBag className="h-4 w-4" /> {t("common.addToCart")}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
