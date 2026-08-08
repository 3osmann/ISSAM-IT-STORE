"use client";

import { motion } from "framer-motion";
import { GitCompareArrows, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useCart } from "@/components/providers/cart-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { useCompare } from "@/components/providers/compare-provider";
import { useT } from "@/components/providers/locale-provider";
import { useProductAnimation } from "@/hooks/useProductAnimation";
import { useFlyToCart } from "@/components/animations/add-to-cart-animation";
import { AnimatedPrice } from "@/components/animations/animated-price";
import { WishlistHeart } from "@/components/animations/wishlist-animation";
import { Rating } from "@/components/store/rating";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ProductSummary } from "@/types";

export function ProductListCard({ product }: { product: ProductSummary }) {
  const { addItem } = useCart();
  const wishlist = useWishlist();
  const compare = useCompare();
  const t = useT();
  const { settings, reduced, features } = useProductAnimation();
  const { flyToCart } = useFlyToCart();
  const imageRef = useRef<HTMLAnchorElement>(null);

  const outOfStock = product.stock <= 0;
  const isWishlisted = wishlist.has(product.id);
  const image = product.image;

  function handleAdd() {
    const el = imageRef.current;
    if (el) flyToCart(el.getBoundingClientRect(), image);
    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image,
      price: Number(product.price),
      compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
      stock: product.stock,
    });
  }

  const entrance = features.entrance;

  return (
    <motion.div
      initial={entrance ? { opacity: 0, y: reduced ? 0 : 16 * settings.intensity } : false}
      whileInView={entrance ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, amount: 0.2 }}
      transition={entrance ? { type: "spring", stiffness: settings.springStiffness, damping: settings.springDamping, delay: settings.delay } : undefined}
      whileHover={features.hover ? { y: -3, boxShadow: "0 16px 40px -12px hsl(var(--foreground) / 0.2)" } : undefined}
      className="group flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-soft transition-shadow sm:flex-row"
    >
      <Link
        ref={imageRef}
        href={`/product/${product.slug}`}
        className="relative block h-44 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-52"
      >
        <Image
          src={image || "/placeholder.png"}
          alt={product.name}
          fill
          sizes="208px"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {outOfStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-background/60 text-sm font-semibold">{t("common.outOfStock")}</span>
        )}
      </Link>

      <div className="flex flex-1 flex-col">
        {product.brandName && <p className="text-xs font-medium text-muted-foreground">{product.brandName}</p>}
        <Link href={`/product/${product.slug}`} className="mt-1 font-heading text-lg font-bold hover:text-primary">
          {product.name}
        </Link>
        {product.shortDescription && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{product.shortDescription}</p>}
        <div className="mt-2">
          <Rating value={Number(product.rating)} count={product.ratingCount} size={13} />
        </div>
        <div className="mt-3">
          <AnimatedPrice price={Number(product.price)} compareAtPrice={product.compareAtPrice ? Number(product.compareAtPrice) : null} flashPrice={product.flashDealPrice ? Number(product.flashDealPrice) : null} size="lg" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button disabled={outOfStock} onClick={handleAdd}>
            <ShoppingBag className="h-4 w-4" /> {t("common.addToCart")}
          </Button>
          <WishlistHeart
            active={isWishlisted}
            onToggle={() => wishlist.toggle(product.id)}
            ariaLabel={isWishlisted ? t("product.wishlistRemove") : t("product.wishlistAdd")}
            className="h-10 w-10 rounded-xl border transition-colors hover:border-primary"
          />
          <Button variant="outline" size="icon" onClick={() => compare.toggle(product.id)} aria-label="Compare">
            <GitCompareArrows className={cn("h-4 w-4", compare.has(product.id) && "text-primary")} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
