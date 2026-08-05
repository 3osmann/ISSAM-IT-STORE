"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useDeferredValue, useMemo, useState } from "react";
import { LayoutGrid, List, SlidersHorizontal, Star } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn, formatCurrency } from "@/lib/utils";

type FiltersProps = {
  categories: Array<{ name: string; slug: string; icon: string | null }>;
  brands: Array<{ name: string; slug: string }>;
  minPrice: number;
  maxPrice: number;
};

export function useProductsSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function update(next: Record<string, string | null>) {
    const sp = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value === null || value === "" || value === undefined) sp.delete(key);
      else sp.set(key, value);
    }
    sp.delete("page");
    router.push(`${pathname}?${sp.toString()}`);
  }

  return { params, update };
}

export function ProductFilters({ categories, brands, minPrice, maxPrice }: FiltersProps) {
  const { params, update } = useProductsSearch();
  const router = useRouter();
  const pathname = usePathname();
  const [priceRange, setPriceRange] = useState<[number, number]>([
    Number(params.get("minPrice")) || minPrice,
    Number(params.get("maxPrice")) || maxPrice,
  ]);
  const deferredPrice = useDeferredValue(priceRange);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeCategory = params.get("category");
  const activeBrand = params.get("brand");
  const rating = params.get("rating");
  const inStock = params.get("inStock") === "1";

  const priceSummary = useMemo(
    () => (
      <div className="flex items-center justify-between text-sm">
        <span>{formatCurrency(deferredPrice[0])}</span>
        <span>{formatCurrency(deferredPrice[1])}</span>
      </div>
    ),
    [deferredPrice]
  );

  const content = (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <h3 className="mb-3 font-heading text-sm font-bold">Search</h3>
        <Input
          defaultValue={params.get("q") || ""}
          placeholder="Search products…"
          onKeyDown={(e) => {
            if (e.key === "Enter") update({ q: (e.target as HTMLInputElement).value || null });
          }}
        />
      </div>

      <Separator />

      {/* Categories */}
      <div>
        <h3 className="mb-3 font-heading text-sm font-bold">Categories</h3>
        <div className="space-y-1">
          <button
            onClick={() => update({ category: null })}
            className={cn("block w-full rounded-lg px-2 py-1.5 text-left text-sm transition-colors hover:bg-muted", !activeCategory && "font-semibold text-primary")}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              onClick={() => update({ category: c.slug === activeCategory ? null : c.slug })}
              className={cn("block w-full rounded-lg px-2 py-1.5 text-left text-sm transition-colors hover:bg-muted", activeCategory === c.slug && "font-semibold text-primary")}
            >
              {c.icon && <span className="mr-2">{c.icon}</span>}
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Price */}
      <div>
        <h3 className="mb-4 font-heading text-sm font-bold">Price Range</h3>
        <Slider
          min={minPrice}
          max={maxPrice}
          step={10}
          value={deferredPrice}
          onValueChange={(v) => setPriceRange(v as [number, number])}
          onValueCommit={(v) => {
            const [lo, hi] = v as [number, number];
            update({ minPrice: lo === minPrice ? null : String(lo), maxPrice: hi === maxPrice ? null : String(hi) });
          }}
        />
        <div className="mt-3">{priceSummary}</div>
      </div>

      <Separator />

      {/* Brands */}
      <div>
        <h3 className="mb-3 font-heading text-sm font-bold">Brands</h3>
        <div className="max-h-52 space-y-1 overflow-y-auto">
          {brands.map((b) => (
            <Label key={b.slug} className="flex cursor-pointer items-center gap-2 rounded-lg px-1 py-1 text-sm hover:bg-muted">
              <Checkbox
                checked={activeBrand === b.slug}
                onCheckedChange={() => update({ brand: activeBrand === b.slug ? null : b.slug })}
              />
              {b.name}
            </Label>
          ))}
        </div>
      </div>

      <Separator />

      {/* Rating */}
      <div>
        <h3 className="mb-3 font-heading text-sm font-bold">Rating</h3>
        <div className="space-y-1">
          {[4, 3, 2].map((r) => (
            <button
              key={r}
              onClick={() => update({ rating: rating === String(r) ? null : String(r) })}
              className={cn("flex w-full items-center gap-1 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-muted", rating === String(r) && "font-semibold text-primary")}
            >
              {Array.from({ length: r }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              ))}
              <span className="ml-1">& up</span>
            </button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Availability */}
      <Label className="flex cursor-pointer items-center gap-2 text-sm">
        <Checkbox checked={inStock} onCheckedChange={(v) => update({ inStock: v ? "1" : null })} />
        In stock only
      </Label>

      <Button
        variant="outline"
        className="w-full"
        onClick={() => router.push(pathname)}
      >
        <SlidersHorizontal className="h-4 w-4" /> Reset Filters
      </Button>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:block">{content}</aside>

      {/* Mobile toggle */}
      <div className="lg:hidden">
        <Button variant="outline" className="w-full" onClick={() => setMobileOpen((v) => !v)}>
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </Button>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-3 rounded-2xl border bg-card p-4">
            {content}
          </motion.div>
        )}
      </div>
    </>
  );
}

export function SortAndView({ total }: { total: number }) {
  const { params, update } = useProductsSearch();
  const sort = params.get("sort") || "newest";
  const view = params.get("view") || "grid";
  const q = params.get("q");

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="text-sm text-muted-foreground">
        {q ? (
          <>Results for <span className="font-semibold text-foreground">“{q}”</span> — {total}</>
        ) : (
          <>{total} products</>
        )}
      </div>
      <div className="flex items-center gap-2">
        <select
          value={sort}
          onChange={(e) => update({ sort: e.target.value })}
          className="h-9 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
          <option value="sold">Best Selling</option>
        </select>
        <div className="flex overflow-hidden rounded-lg border">
          <button
            onClick={() => update({ view: "grid" })}
            className={cn("flex h-9 w-9 items-center justify-center transition-colors", view !== "list" ? "bg-primary text-primary-foreground" : "hover:bg-muted")}
            aria-label="Grid view"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            onClick={() => update({ view: "list" })}
            className={cn("flex h-9 w-9 items-center justify-center transition-colors", view === "list" ? "bg-primary text-primary-foreground" : "hover:bg-muted")}
            aria-label="List view"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
