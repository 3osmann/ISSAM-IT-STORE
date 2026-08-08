"use client";

import { useQuery } from "@tanstack/react-query";
import { useDeferredValue, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, TrendingUp, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { RowSkeleton } from "@/components/animations/skeleton";
import { useT } from "@/components/providers/locale-provider";
import { useProductAnimation } from "@/hooks/useProductAnimation";
import { formatCurrency } from "@/lib/utils";

type SearchResult = {
  id: string;
  name: string;
  slug: string;
  price: number;
  image: string | null;
  categoryName: string | null;
};

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const t = useT();
  const { settings, features } = useProductAnimation();
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);

  const { data, isFetching } = useQuery({
    queryKey: ["search", deferred],
    queryFn: async () => {
      if (!deferred.trim()) return [];
      const res = await fetch(`/api/products?q=${encodeURIComponent(deferred.trim())}&limit=6`);
      if (!res.ok) return [];
      const json = await res.json();
      return (json.data ?? json) as SearchResult[];
    },
    enabled: open && deferred.trim().length > 0,
  });

  useEffect(() => {
    if (!open) {
      setQuery("");
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 sm:rounded-2xl">
        <DialogHeader className="border-b p-4">
          <DialogTitle className="sr-only">Search</DialogTitle>
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("common.search") + "…"}
              className="h-12 rounded-xl border-none pl-10 pr-10 text-base shadow-none focus-visible:ring-0"
            />
            <button
              onClick={() => onOpenChange(false)}
              className="absolute end-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          <AnimatePresence>
            {query.trim() === "" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-6 text-center">
                <TrendingUp className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">Start typing to search our catalog…</p>
              </motion.div>
            )}
          </AnimatePresence>

          {isFetching && (
            <div className="space-y-2 p-2">
              {[0, 1, 2].map((i) => (
                <RowSkeleton key={i} />
              ))}
            </div>
          )}

          {!isFetching && data?.length === 0 && query.trim() !== "" && (
            <div className="p-6 text-center text-sm text-muted-foreground">No results for “{query}”</div>
          )}

          <AnimatePresence initial={false}>
            {data?.map((p, i) => (
              <motion.div
                key={p.id}
                initial={features.search ? { opacity: 0, y: 12, scale: 0.98 } : false}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={features.search ? { type: "spring", stiffness: settings.springStiffness, damping: settings.springDamping, delay: i * settings.staggerDelay } : undefined}
              >
                <Link
                  href={`/product/${p.slug}`}
                  onClick={() => onOpenChange(false)}
                  className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-muted/60"
                >
                  <Image src={p.image || "/placeholder.png"} alt={p.name} width={56} height={56} className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.categoryName}</p>
                  </div>
                  <span className="shrink-0 font-semibold text-primary">{formatCurrency(p.price)}</span>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>

          {data && data.length > 0 && (
            <Link
              href={`/products?q=${encodeURIComponent(query)}`}
              onClick={() => onOpenChange(false)}
              className="mt-2 block rounded-xl bg-primary/5 p-3 text-center text-sm font-medium text-primary hover:bg-primary/10"
            >
              {t("common.viewAll")} →
            </Link>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
