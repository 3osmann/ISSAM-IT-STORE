"use client";

import { motion } from "framer-motion";
import { GitCompareArrows, Heart, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/providers/cart-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { useCompare } from "@/components/providers/compare-provider";
import { useT } from "@/components/providers/locale-provider";
import { Rating } from "@/components/store/rating";
import { Price } from "@/components/store/price";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ProductSummary } from "@/types";

export function ProductListCard({ product }: { product: ProductSummary }) {
  const { addItem } = useCart();
  const wishlist = useWishlist();
  const compare = useCompare();
  const t = useT();
  const outOfStock = product.stock <= 0;
  const isWishlisted = wishlist.has(product.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-soft transition-shadow hover:shadow-card-hover sm:flex-row"
    >
      <Link href={`/product/${product.slug}`} className="relative block h-44 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-52">
        <Image
          src={product.image || "/placeholder.png"}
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
          <Price price={Number(product.price)} compareAtPrice={product.compareAtPrice ? Number(product.compareAtPrice) : null} flashPrice={product.flashDealPrice ? Number(product.flashDealPrice) : null} size="lg" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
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
          <Button variant="outline" size="icon" onClick={() => wishlist.toggle(product.id)} aria-label="Wishlist">
            <Heart className={cn("h-4 w-4", isWishlisted && "fill-rose-500 text-rose-500")} />
          </Button>
          <Button variant="outline" size="icon" onClick={() => compare.toggle(product.id)} aria-label="Compare">
            <GitCompareArrows className={cn("h-4 w-4", compare.has(product.id) && "text-primary")} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
