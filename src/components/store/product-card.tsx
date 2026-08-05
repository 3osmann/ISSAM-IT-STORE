"use client";

import { motion } from "framer-motion";
import { Eye, GitCompareArrows, Heart, ShoppingBag, Timer } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/providers/cart-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { useCompare } from "@/components/providers/compare-provider";
import { useT } from "@/components/providers/locale-provider";
import { Badge } from "@/components/ui/badge";
import { Rating } from "@/components/store/rating";
import { Price } from "@/components/store/price";
import { cn } from "@/lib/utils";
import type { ProductSummary } from "@/types";

export function ProductCard({ product, index = 0 }: { product: ProductSummary; index?: number }) {
  const { addItem } = useCart();
  const wishlist = useWishlist();
  const compare = useCompare();
  const t = useT();

  const outOfStock = product.stock <= 0;
  const isWishlisted = wishlist.has(product.id);
  const isCompared = compare.has(product.id);
  const image = product.image;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: (index % 4) * 0.06 }}
      whileHover={{ y: -6 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft transition-shadow hover:shadow-card-hover"
    >
      {/* Image */}
      <Link href={`/product/${product.slug}`} className="relative aspect-square overflow-hidden bg-muted">
        <Image
          src={image || "/placeholder.png"}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />

        {/* Badges */}
        <div className="absolute start-3 top-3 flex flex-col items-start gap-1.5">
          {product.isFlashDeal && product.flashDealPrice && (
            <Badge className="bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-lg">
              <Timer className="mr-1 h-3 w-3" /> {t("common.flashDeal")}
            </Badge>
          )}
          {product.compareAtPrice && Number(product.compareAtPrice) > product.price && (
            <Badge variant="destructive">{t("common.onSale")}</Badge>
          )}
          {product.isBestSeller && <Badge className="bg-amber-500 text-white">{t("common.bestSeller")}</Badge>}
          {product.isNewArrival && !product.isBestSeller && <Badge variant="success">{t("common.newArrival")}</Badge>}
        </div>

        {/* Quick actions */}
        <div className="absolute end-3 top-3 flex flex-col gap-2 opacity-0 transition-all duration-300 group-hover:opacity-100">
          <ActionButton
            active={isWishlisted}
            label={t("product.wishlistAdd")}
            onClick={(e) => {
              e.preventDefault();
              wishlist.toggle(product.id);
            }}
          >
            <Heart className={cn("h-4 w-4", isWishlisted && "fill-rose-500 text-rose-500")} />
          </ActionButton>
          <ActionButton
            active={isCompared}
            label={t("product.compareAdd")}
            onClick={(e) => {
              e.preventDefault();
              compare.toggle(product.id);
            }}
          >
            <GitCompareArrows className={cn("h-4 w-4", isCompared && "text-primary")} />
          </ActionButton>
        </div>

        {/* Out of stock overlay */}
        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-[2px]">
            <span className="rounded-full bg-foreground px-4 py-1.5 text-sm font-semibold text-background">{t("common.outOfStock")}</span>
          </div>
        )}
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        {product.brandName && (
          <p className="text-xs font-medium text-muted-foreground">{product.brandName}</p>
        )}
        <Link href={`/product/${product.slug}`} className="mt-1 line-clamp-2 min-h-[2.6rem] text-sm font-semibold transition-colors hover:text-primary">
          {product.name}
        </Link>
        <div className="mt-1.5">
          <Rating value={Number(product.rating)} count={product.ratingCount} size={13} />
        </div>
        <div className="mt-2">
          <Price price={Number(product.price)} compareAtPrice={product.compareAtPrice ? Number(product.compareAtPrice) : null} flashPrice={product.flashDealPrice ? Number(product.flashDealPrice) : null} />
        </div>

        <div className="mt-3 flex items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.94 }}
            disabled={outOfStock}
            onClick={() => addItem({ productId: product.id, name: product.name, slug: product.slug, image, price: Number(product.price), compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null, stock: product.stock })}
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
    </motion.div>
  );
}

function ActionButton({ children, onClick, label, active }: { children: React.ReactNode; onClick: (e: React.MouseEvent) => void; label: string; active?: boolean }) {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full border bg-background/90 shadow-sm backdrop-blur transition-all hover:scale-110 hover:border-primary",
        active && "border-primary text-primary"
      )}
    >
      {children}
    </button>
  );
}
