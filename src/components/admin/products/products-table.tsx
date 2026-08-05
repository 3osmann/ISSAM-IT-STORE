"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Package, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Price } from "@/components/store/price";
import { cn } from "@/lib/utils";
import { deleteProduct, toggleProductFlag } from "@/actions/admin";

type Row = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  status: string;
  image: string | null;
  categoryName: string | null;
  brandName: string | null;
  soldCount: number;
  isFeatured: boolean;
};

const FILTERS = ["ALL", "ACTIVE", "DRAFT", "INACTIVE"];

export function ProductsTable({ products, categories, brands }: { products: Row[]; categories: { id: string; name: string }[]; brands: { id: string; name: string }[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = searchParams.get("status") || "ALL";
  const [pending, startTransition] = useTransition();

  function onDelete(id: string, name: string) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    startTransition(async () => {
      const res = await deleteProduct(id);
      if (res.ok) {
        toast.success("Product deleted");
        router.refresh();
      }
    });
  }

  function onToggle(id: string, flag: "isFeatured" | "status") {
    startTransition(async () => {
      await toggleProductFlag(id, flag);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => {
                const sp = new URLSearchParams(searchParams.toString());
                if (f === "ALL") sp.delete("status");
                else sp.set("status", f);
                router.push(`/admin/products?${sp.toString()}`);
              }}
              className={cn("rounded-full px-3 py-1.5 text-xs font-medium transition", current === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/70")}
            >
              {f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-56">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search products…"
              className="pl-9"
              defaultValue={searchParams.get("q") ?? ""}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const sp = new URLSearchParams(searchParams.toString());
                  const v = (e.target as HTMLInputElement).value.trim();
                  if (v) sp.set("q", v);
                  else sp.delete("q");
                  router.push(`/admin/products?${sp.toString()}`);
                }
              }}
            />
          </div>
          <Button asChild>
            <Link href="/admin/products/new"><Plus className="me-1 h-4 w-4" /> Add</Link>
          </Button>
        </div>
      </div>

      {products.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-20 text-center">
            <Package className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground">No products found.</p>
            <Button asChild className="mt-4"><Link href="/admin/products/new">Add your first product</Link></Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {products.map((p) => (
                <div key={p.id} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image || "/placeholder.png"} alt={p.name} className="h-full w-full object-cover" loading="lazy" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-medium">{p.name}</p>
                      <button
                        onClick={() => onToggle(p.id, "isFeatured")}
                        className={cn("text-muted-foreground transition hover:text-amber-500", p.isFeatured && "text-amber-500")}
                        title="Toggle featured"
                      >
                        <Star className="h-4 w-4" fill={p.isFeatured ? "currentColor" : "none"} />
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {p.sku} · {p.categoryName ?? "—"} · {p.brandName ?? "—"} · {p.soldCount} sold
                    </p>
                  </div>
                  <div className="text-right">
                    <Price value={p.price} className="text-sm font-semibold" />
                    <p className={cn("text-xs font-medium", p.stock <= 5 ? "text-red-500" : p.stock <= 20 ? "text-amber-500" : "text-emerald-500")}>
                      {p.stock} in stock
                    </p>
                  </div>
                  <Badge
                    variant={p.status === "ACTIVE" ? "success" : p.status === "DRAFT" ? "warning" : "secondary"}
                    className="hidden sm:inline-flex"
                  >
                    {p.status.toLowerCase()}
                  </Badge>
                  <div className="flex gap-1">
                    <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                      <Link href={`/admin/products/${p.id}/edit`} aria-label="Edit"><Pencil className="h-4 w-4" /></Link>
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => onDelete(p.id, p.name)} disabled={pending} aria-label="Delete">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
