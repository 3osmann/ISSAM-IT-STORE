"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { ProductGrid } from "@/components/store/product-grid";
import { ProductGridSkeleton } from "@/components/store/product-grid-skeleton";
import { useT } from "@/components/providers/locale-provider";

type ApiProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  rating: number;
  image: string | null;
  categoryName: string | null;
};

export default function WishlistPage() {
  const t = useT();
  const { ids } = useWishlist();
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (ids.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetch(`/api/products?ids=${encodeURIComponent(ids.join(","))}&limit=24`)
      .then((r) => r.json())
      .then((data) => setProducts(data.data ?? []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [ids]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-heading text-3xl font-bold">{t("common.wishlist")}</h1>

      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-center">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-muted">
              <Heart className="h-12 w-12 text-muted-foreground" />
            </div>
          </motion.div>
          <p className="text-muted-foreground">{t("account.noWishlist")}</p>
          <Link href="/products" className="mt-6 font-semibold text-primary hover:underline">
            {t("cart.startShopping")} →
          </Link>
        </div>
      ) : (
        <ProductGrid
          products={products.map((p) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            price: p.price,
            compareAtPrice: p.compareAtPrice,
            flashDealPrice: null,
            flashDealEndsAt: null,
            stock: p.stock,
            rating: p.rating,
            ratingCount: 0,
            soldCount: 0,
            isFeatured: false,
            isBestSeller: false,
            isNewArrival: false,
            isFlashDeal: false,
            image: p.image,
            categorySlug: null,
            categoryName: p.categoryName,
            brandName: null,
            brandSlug: null,
            shortDescription: null,
          }))}
        />
      )}
    </div>
  );
}
