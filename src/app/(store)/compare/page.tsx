"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Scale, Trash2 } from "lucide-react";
import { useCompare } from "@/components/providers/compare-provider";
import { Button } from "@/components/ui/button";
import { Rating } from "@/components/store/rating";
import { Price } from "@/components/store/price";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/components/providers/locale-provider";
import { cn } from "@/lib/utils";

type CompareProduct = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  rating: number;
  ratingCount: number;
  image: string | null;
  categoryName: string | null;
  brandName: string | null;
  attributes: { name: string; value: string }[];
};

export default function ComparePage() {
  const t = useT();
  const { ids, toggle } = useCompare();
  const [products, setProducts] = useState<CompareProduct[]>([]);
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

  const allAttributeNames = useMemo(() => {
    const names = new Set<string>();
    products.forEach((p) => p.attributes.forEach((a) => names.add(a.name)));
    return Array.from(names).slice(0, 12);
  }, [products]);

  const attrValue = (p: CompareProduct, name: string) => p.attributes.find((a) => a.name === name)?.value ?? "—";

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="mt-8 grid grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-heading text-3xl font-bold">{t("common.compare")}</h1>

      {products.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-center">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-muted">
              <Scale className="h-12 w-12 text-muted-foreground" />
            </div>
          </motion.div>
          <p className="text-muted-foreground">Add up to 4 products to compare side by side.</p>
          <Link href="/products" className="mt-6 font-semibold text-primary hover:underline">
            {t("cart.startShopping")} →
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            {/* Header row */}
            <div className="grid grid-cols-[140px_repeat(var(--cols),minmax(0,1fr))] gap-3" style={{ ["--cols" as string]: products.length }}>
              <div />
              {products.map((p) => (
                <div key={p.id} className="glass-card relative overflow-hidden rounded-2xl p-4 text-center">
                  <button
                    onClick={() => toggle(p.id)}
                    className="absolute right-2 top-2 z-10 rounded-full bg-background/80 p-1.5 text-muted-foreground transition hover:text-destructive"
                    aria-label="Remove"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <Link href={`/product/${p.slug}`}>
                    <div className="mx-auto aspect-square w-full overflow-hidden rounded-xl bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image || "/placeholder.png"} alt={p.name} className="h-full w-full object-cover" loading="lazy" />
                    </div>
                    <p className="mt-3 line-clamp-2 text-sm font-semibold hover:text-primary">{p.name}</p>
                  </Link>
                  <div className="mt-2 flex justify-center">
                    <Price value={p.price} compareAt={p.compareAtPrice} />
                  </div>
                  <div className="mt-1 flex justify-center">
                    <Rating value={p.rating} size={14} />
                  </div>
                  <Badge variant={p.stock > 0 ? "success" : "destructive"} className="mt-2">
                    {p.stock > 0 ? `${t("common.inStock")} · ${p.stock}` : t("common.outOfStock")}
                  </Badge>
                </div>
              ))}
            </div>

            {/* Attribute rows */}
            {allAttributeNames.map((name) => (
              <div key={name} className="grid grid-cols-[140px_repeat(var(--cols),minmax(0,1fr))] gap-3 border-b py-3 text-sm" style={{ ["--cols" as string]: products.length }}>
                <p className="font-medium text-muted-foreground">{name}</p>
                {products.map((p) => (
                  <p key={p.id} className={cn("text-center", attrValue(p, name) === "—" && "text-muted-foreground")}>
                    {attrValue(p, name)}
                  </p>
                ))}
              </div>
            ))}

            {/* Common info */}
            <div className="mt-4 grid grid-cols-[140px_repeat(var(--cols),minmax(0,1fr))] gap-3" style={{ ["--cols" as string]: products.length }}>
              <p className="font-medium text-muted-foreground">{t("product.category")}</p>
              {products.map((p) => (
                <p key={p.id} className="text-center text-sm">{p.categoryName ?? "—"}</p>
              ))}
            </div>
            <div className="grid grid-cols-[140px_repeat(var(--cols),minmax(0,1fr))] gap-3 py-3" style={{ ["--cols" as string]: products.length }}>
              <p className="font-medium text-muted-foreground">{t("product.brand")}</p>
              {products.map((p) => (
                <p key={p.id} className="text-center text-sm">{p.brandName ?? "—"}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
