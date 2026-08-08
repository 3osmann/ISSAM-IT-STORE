"use client";

import { GitCompareArrows, Heart, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AnimatedModal } from "@/components/animations/animated-modal";
import { AnimatedPrice } from "@/components/animations/animated-price";
import { WishlistHeart } from "@/components/animations/wishlist-animation";
import { Rating } from "@/components/store/rating";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/providers/cart-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { useCompare } from "@/components/providers/compare-provider";
import { useT } from "@/components/providers/locale-provider";
import { cn } from "@/lib/utils";
import type { ProductSummary } from "@/types";

/**
 * Premium Quick View modal — image reveal + product info + add-to-cart,
 * opened with a spring scale/slide animation.
 */
export function QuickView({ product, open, onClose }: { product: ProductSummary | null; open: boolean; onClose: () => void }) {
  const { addItem } = useCart();
  const wishlist = useWishlist();
  const compare = useCompare();
  const t = useT();
  if (!product) return null;

  const outOfStock = product.stock <= 0;
  const isWishlisted = wishlist.has(product.id);

  return (
    <AnimatedModal open={open} onClose={onClose} labelledBy="quickview-title" className="max-w-2xl">
      <div className="grid gap-0 sm:grid-cols-2">
        <div className="relative aspect-square bg-muted">
          <Image src={product.image || "/placeholder.png"} alt={product.name} fill sizes="(max-width:640px) 100vw, 320px" className="object-cover" />
        </div>

        <div className="flex flex-col gap-3 p-5 sm:p-6">
          {product.brandName && <p className="text-xs font-semibold uppercase tracking-wide text-primary">{product.brandName}</p>}
          <h3 id="quickview-title" className="font-heading text-lg font-bold leading-tight">
            {product.name}
          </h3>
          <Rating value={product.rating} count={product.ratingCount} size={13} />
          <AnimatedPrice price={Number(product.price)} compareAtPrice={product.compareAtPrice ? Number(product.compareAtPrice) : null} flashPrice={product.flashDealPrice ? Number(product.flashDealPrice) : null} size="lg" />
          {product.shortDescription && <p className="line-clamp-3 text-sm text-muted-foreground">{product.shortDescription}</p>}
          <p className="text-sm">
            {outOfStock ? (
              <span className="font-semibold text-destructive">{t("common.outOfStock")}</span>
            ) : (
              <span className="font-semibold text-success">{t("product.inStockNow")}</span>
            )}
          </p>

          <div className="mt-1 flex flex-col gap-2">
            <Button
              size="lg"
              disabled={outOfStock}
              onClick={() =>
                addItem({
                  productId: product.id,
                  name: product.name,
                  slug: product.slug,
                  image: product.image,
                  price: Number(product.price),
                  compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
                  stock: product.stock,
                })
              }
            >
              <ShoppingBag className="h-4 w-4" /> {t("common.addToCart")}
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/product/${product.slug}`} onClick={onClose}>
                View full details →
              </Link>
            </Button>
          </div>

          <div className="mt-2 flex items-center gap-2">
            <WishlistHeart
              active={isWishlisted}
              onToggle={() => wishlist.toggle(product.id)}
              ariaLabel={isWishlisted ? t("product.wishlistRemove") : t("product.wishlistAdd")}
              className="h-10 w-10 rounded-xl border transition-colors hover:border-primary"
            />
            <button
              onClick={() => compare.toggle(product.id)}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl border transition-colors hover:border-primary",
                compare.has(product.id) && "border-primary text-primary"
              )}
              aria-label={t("product.compareAdd")}
            >
              <GitCompareArrows className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </AnimatedModal>
  );
}
