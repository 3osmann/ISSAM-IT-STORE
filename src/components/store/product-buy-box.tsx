"use client";

import { motion } from "framer-motion";
import { GitCompareArrows, Heart, Minus, Plus, RotateCcw, ShieldCheck, ShoppingBag, Truck, Zap } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/providers/cart-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { useCompare } from "@/components/providers/compare-provider";
import { useT } from "@/components/providers/locale-provider";
import { useProductAnimation } from "@/hooks/useProductAnimation";
import { AnimatedPrice } from "@/components/animations/animated-price";
import { AnimatedBadge } from "@/components/animations/animated-badge";
import { WishlistHeart } from "@/components/animations/wishlist-animation";
import { Button } from "@/components/ui/button";
import { Rating } from "@/components/store/rating";
import { CountdownTimer } from "@/components/store/countdown-timer";
import { cn } from "@/lib/utils";

type BuyBoxProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  flashDealPrice: number | null;
  flashDealEndsAt: Date | null;
  stock: number;
  rating: number;
  ratingCount: number;
  soldCount: number;
  sku: string;
  brand: string | null;
  warranty: string | null;
  image: string | null;
  variants: Array<{ id: string; name: string; price?: number }>;
};

export function ProductBuyBox({ product }: { product: BuyBoxProduct }) {
  const { addItem } = useCart();
  const wishlist = useWishlist();
  const compare = useCompare();
  const t = useT();
  const { settings, reduced, features } = useProductAnimation();
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState(product.variants[0]?.id ?? null);

  const activeVariant = product.variants.find((v) => v.id === variant);
  const effectivePrice = activeVariant?.price ?? product.flashDealPrice ?? product.price;
  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= 5;

  function addToCart() {
    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image: product.image,
      price: effectivePrice,
      compareAtPrice: product.compareAtPrice,
      stock: product.stock,
      quantity: qty,
      options: variant ? { variant: activeVariant?.name ?? "" } : undefined,
    });
  }

  const entrance = features.entrance;

  return (
    <motion.div
      initial={entrance ? { opacity: 0, y: reduced ? 0 : 24 * settings.intensity, scale: 0.98 } : false}
      animate={entrance ? { opacity: 1, y: 0, scale: 1 } : undefined}
      transition={entrance ? { type: "spring", stiffness: settings.springStiffness, damping: settings.springDamping, delay: settings.delay } : undefined}
      className="space-y-5"
    >
      {product.brand && <p className="text-sm font-medium text-primary">{product.brand}</p>}

      <h1 className="font-heading text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{product.name}</h1>

      <div className="flex flex-wrap items-center gap-4">
        <Rating value={product.rating} count={product.ratingCount} size={15} />
        <span className="text-xs text-muted-foreground">{t("product.sold", { count: product.soldCount })}</span>
        {product.sku && <span className="text-xs text-muted-foreground">{t("product.sku")}: {product.sku}</span>}
      </div>

      <div className="flex items-end justify-between gap-4">
        <AnimatedPrice price={product.price} compareAtPrice={product.compareAtPrice} flashPrice={product.flashDealPrice} size="lg" />
        {product.flashDealEndsAt && (
          <AnimatedBadge kind="pulse">
            <div className="flex flex-col items-end gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 dark:border-rose-500/30 dark:bg-rose-500/10">
              <span className="flex items-center gap-1 text-xs font-semibold text-rose-500">
                <Zap className="h-3.5 w-3.5" /> {t("product.flashEndsIn")}
              </span>
              <CountdownTimer target={product.flashDealEndsAt} />
            </div>
          </AnimatedBadge>
        )}
      </div>

      {/* Variants */}
      {product.variants.length > 1 && (
        <div>
          <p className="mb-2 text-sm font-medium">
            {t("common.quantity") === "Quantity" ? "Variant" : "Variant"} — {activeVariant?.name}
          </p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <motion.button
                key={v.id}
                layout
                whileTap={{ scale: 0.95 }}
                onClick={() => setVariant(v.id)}
                className={cn(
                  "rounded-xl border px-4 py-2 text-sm font-medium transition-all",
                  variant === v.id ? "border-primary bg-primary/10 text-primary" : "hover:border-primary/40"
                )}
              >
                {v.name}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Stock */}
      <div className="flex items-center gap-2 text-sm">
        {outOfStock ? (
          <span className="font-semibold text-destructive">{t("common.outOfStock")}</span>
        ) : lowStock ? (
          <span className="flex items-center gap-1.5 font-semibold text-warning">
            <motion.span
              className="inline-block h-2 w-2 rounded-full bg-warning"
              animate={features.lowStock ? { scale: [1, 1.6, 1], opacity: [1, 0.5, 1] } : undefined}
              transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
            />
            {t("common.lowStock", { count: product.stock })}
          </span>
        ) : (
          <span className="font-semibold text-success">
            <motion.span
              className="mr-1.5 inline-block h-2 w-2 rounded-full bg-success"
              animate={features.lowStock ? { scale: [1, 1.4, 1] } : undefined}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            />
            {t("product.inStockNow")}
          </span>
        )}
      </div>

      {/* Qty + Add */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-xl border">
          <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-3 hover:text-primary" aria-label="Decrease">
            <Minus className="h-4 w-4" />
          </button>
          <motion.span key={qty} initial={features.price ? { scale: 1.3 } : false} animate={{ scale: 1 }} className="w-10 text-center font-semibold">
            {qty}
          </motion.span>
          <button onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))} className="p-3 hover:text-primary" aria-label="Increase">
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          disabled={outOfStock}
          onClick={addToCart}
          className={cn(
            "flex h-12 flex-1 min-w-[180px] items-center justify-center gap-2 rounded-xl text-base font-semibold transition-all",
            outOfStock ? "cursor-not-allowed bg-muted text-muted-foreground" : "bg-gradient-to-r from-primary to-accent text-white shadow-lg hover:brightness-110"
          )}
        >
          <ShoppingBag className="h-5 w-5" />
          {t("common.addToCart")}
        </motion.button>
      </div>

      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" disabled={outOfStock} onClick={addToCart} asChild>
          <Link href="/checkout">
            <Zap className="h-4 w-4 text-amber-500" />
            {t("common.buyNow")}
          </Link>
        </Button>
      </div>

      <div className="flex gap-2">
        <WishlistHeart
          active={wishlist.has(product.id)}
          onToggle={() => wishlist.toggle(product.id)}
          ariaLabel={wishlist.has(product.id) ? t("product.wishlistRemove") : t("product.wishlistAdd")}
          className={cn(
            "flex-1 items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors hover:bg-muted",
            wishlist.has(product.id) && "text-rose-500"
          )}
        >
          <Heart className={cn("h-4 w-4", wishlist.has(product.id) && "fill-rose-500 text-rose-500")} />
          {wishlist.has(product.id) ? t("product.wishlistRemove") : t("product.wishlistAdd")}
        </WishlistHeart>
        <Button variant="ghost" className={cn("flex-1", compare.has(product.id) && "text-primary")} onClick={() => compare.toggle(product.id)}>
          <GitCompareArrows className="h-4 w-4" />
          {compare.has(product.id) ? t("product.removeFromCompare") : t("product.compareAdd")}
        </Button>
      </div>

      {/* Trust badges */}
      <div className="grid grid-cols-1 gap-2 rounded-2xl border bg-muted/30 p-4 text-sm sm:grid-cols-3">
        <div className="flex items-center gap-2">
          <Truck className="h-4 w-4 shrink-0 text-primary" />
          <span className="text-xs">Free shipping $100+</span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-success" />
          <span className="text-xs">{product.warranty || "2-year warranty"}</span>
        </div>
        <div className="flex items-center gap-2">
          <RotateCcw className="h-4 w-4 shrink-0 text-warning" />
          <span className="text-xs">14-day returns</span>
        </div>
      </div>
    </motion.div>
  );
}
