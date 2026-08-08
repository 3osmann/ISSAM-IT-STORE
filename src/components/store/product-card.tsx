"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { Eye, GitCompareArrows, ShoppingBag, Timer } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { memo, useRef, useState } from "react";
import { useCart } from "@/components/providers/cart-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { useCompare } from "@/components/providers/compare-provider";
import { useSettings } from "@/components/providers/settings-provider";
import { useT } from "@/components/providers/locale-provider";
import { useProductAnimation } from "@/hooks/useProductAnimation";
import { useFlyToCart } from "@/components/animations/add-to-cart-animation";
import { ProductTilt } from "@/components/animations/product-tilt";
import { WishlistHeart } from "@/components/animations/wishlist-animation";
import { AnimatedPrice } from "@/components/animations/animated-price";
import { AnimatedBadge } from "@/components/animations/animated-badge";
import { hoverLift } from "@/lib/animations/variants";
import { Badge } from "@/components/ui/badge";
import { Rating } from "@/components/store/rating";
import { cn } from "@/lib/utils";
import type { ProductSummary } from "@/types";

const QuickView = dynamic(() => import("@/components/store/quick-view").then((m) => m.QuickView), { ssr: false });

export const ProductCard = memo(function ProductCard({ product, index = 0 }: { product: ProductSummary; index?: number }) {
  const { addItem } = useCart();
  const wishlist = useWishlist();
  const compare = useCompare();
  const { settings: publicSettings } = useSettings();
  const t = useT();
  const { settings, reduced, features } = useProductAnimation();
  const { flyToCart } = useFlyToCart();
  const imageRef = useRef<HTMLDivElement>(null);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const outOfStock = product.stock <= 0;
  const isWishlisted = wishlist.has(product.id);
  const isCompared = compare.has(product.id);
  const image = product.image;
  const lowStockThreshold = Number(publicSettings?.store?.lowStockThreshold ?? 5);
  const lowStock = !outOfStock && product.stock <= lowStockThreshold;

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

  const entranceDelay = features.entrance ? settings.delay + (index % 4) * settings.staggerDelay : 0;
  const entranceDist = reduced ? 0 : 40 * settings.intensity;

  return (
    <motion.div
      layout={features.filter}
      initial={features.entrance ? { opacity: 0, y: entranceDist, scale: 0.95, filter: reduced ? "none" : "blur(6px)" } : false}
      whileInView={features.entrance ? { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" } : undefined}
      viewport={{ once: true, amount: 0.15 }}
      transition={
        features.entrance
          ? { type: "spring", stiffness: settings.springStiffness, damping: settings.springDamping, delay: entranceDelay }
          : undefined
      }
      whileHover={features.hover ? hoverLift(settings, { reduced }) : undefined}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-soft transition-colors hover:border-primary/40"
    >
      <ProductTilt className="flex h-full flex-1 flex-col">
        {/* Image */}
        <div ref={imageRef} className="relative aspect-square overflow-hidden bg-muted">
          <Link href={`/product/${product.slug}`} className="absolute inset-0" aria-label={product.name}>
            <motion.span
              className="absolute inset-0"
              initial={false}
              animate={features.hover ? { scale: settings.hoverScale } : { scale: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <Image
                src={image || "/placeholder.png"}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover"
              />
            </motion.span>
          </Link>

          {/* Badges */}
          <div className="pointer-events-none absolute start-3 top-3 z-[1] flex flex-col items-start gap-1.5">
            {product.isFlashDeal && product.flashDealPrice && (
              <AnimatedBadge kind="pulse" className="rounded-full">
                <Badge className="bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-lg">
                  <Timer className="mr-1 h-3 w-3" /> {t("common.flashDeal")}
                </Badge>
              </AnimatedBadge>
            )}
            {product.compareAtPrice && Number(product.compareAtPrice) > product.price && (
              <AnimatedBadge kind="pop">
                <Badge variant="destructive">{t("common.onSale")}</Badge>
              </AnimatedBadge>
            )}
            {product.isBestSeller && <Badge className="bg-amber-500 text-white">{t("common.bestSeller")}</Badge>}
            {product.isNewArrival && !product.isBestSeller && <Badge variant="success">{t("common.newArrival")}</Badge>}
          </div>

          {/* Quick actions */}
          <div className="absolute end-3 top-3 z-[1] flex flex-col gap-2 opacity-0 transition-all duration-300 group-hover:opacity-100">
            <WishlistHeart
              active={isWishlisted}
              onToggle={() => wishlist.toggle(product.id)}
              ariaLabel={isWishlisted ? t("product.wishlistRemove") : t("product.wishlistAdd")}
              className="h-9 w-9 rounded-full border bg-background/90 shadow-sm backdrop-blur transition-all hover:scale-110 hover:border-primary"
            />
            <button
              aria-label={t("product.compareAdd")}
              title={t("product.compareAdd")}
              onClick={(e) => {
                e.preventDefault();
                compare.toggle(product.id);
              }}
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full border bg-background/90 shadow-sm backdrop-blur transition-all hover:scale-110 hover:border-primary",
                isCompared && "border-primary text-primary"
              )}
            >
              <GitCompareArrows className={cn("h-4 w-4", isCompared && "text-primary")} />
            </button>
            <button
              aria-label={t("product.preview")}
              title={t("product.preview")}
              onClick={(e) => {
                e.preventDefault();
                setQuickViewOpen(true);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full border bg-background/90 shadow-sm backdrop-blur transition-all hover:scale-110 hover:border-primary"
            >
              <Eye className="h-4 w-4" />
            </button>
          </div>

          {/* Out of stock overlay */}
          {outOfStock && (
            <div className="absolute inset-0 z-[1] flex items-center justify-center bg-background/60 backdrop-blur-[2px]">
              <span className="rounded-full bg-foreground px-4 py-1.5 text-sm font-semibold text-background">{t("common.outOfStock")}</span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col p-4">
          {product.brandName && <p className="text-xs font-medium text-muted-foreground">{product.brandName}</p>}
          <Link href={`/product/${product.slug}`} className="mt-1 line-clamp-2 min-h-[2.6rem] text-sm font-semibold transition-colors hover:text-primary">
            {product.name}
          </Link>
          <div className="mt-1.5">
            <Rating value={Number(product.rating)} count={product.ratingCount} size={13} />
          </div>
          <div className="mt-2">
            {features.price ? (
              <AnimatedPrice price={Number(product.price)} compareAtPrice={product.compareAtPrice ? Number(product.compareAtPrice) : null} flashPrice={product.flashDealPrice ? Number(product.flashDealPrice) : null} />
            ) : (
              <PriceStatic price={Number(product.price)} compareAtPrice={product.compareAtPrice ? Number(product.compareAtPrice) : null} flashPrice={product.flashDealPrice ? Number(product.flashDealPrice) : null} />
            )}
          </div>

          {lowStock && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-warning">
              <motion.span
                className="inline-block h-1.5 w-1.5 rounded-full bg-warning"
                animate={features.lowStock ? { scale: [1, 1.6, 1], opacity: [1, 0.5, 1] } : undefined}
                transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
              />
              {t("common.lowStock", { count: product.stock })}
            </p>
          )}

          <div className="mt-3 flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.94 }}
              disabled={outOfStock}
              onClick={handleAdd}
              className={cn(
                "flex h-10 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all",
                outOfStock
                  ? "cursor-not-allowed bg-muted text-muted-foreground"
                  : "bg-gradient-to-r from-primary to-accent text-white shadow-lg hover:brightness-110 active:scale-[0.98]"
              )}
            >
              <ShoppingBag className="h-4 w-4" />
              {t("common.addToCart")}
            </motion.button>
            <Link
              href={`/product/${product.slug}`}
              className="flex h-10 w-10 items-center justify-center rounded-xl border transition-colors hover:border-primary hover:text-primary"
              aria-label="View"
            >
              <Eye className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </ProductTilt>

      <QuickView product={product} open={quickViewOpen} onClose={() => setQuickViewOpen(false)} />
    </motion.div>
  );
});

function PriceStatic({
  price,
  compareAtPrice,
  flashPrice,
}: {
  price: number;
  compareAtPrice?: number | null;
  flashPrice?: number | null;
}) {
  const salePrice = flashPrice ?? price;
  return (
    <div className="flex flex-wrap items-baseline gap-2" dir="ltr">
      <span className="font-bold text-primary">{salePrice} USD</span>
      {compareAtPrice != null && compareAtPrice > salePrice && (
        <span className="text-xs text-muted-foreground line-through">{compareAtPrice} USD</span>
      )}
    </div>
  );
}
