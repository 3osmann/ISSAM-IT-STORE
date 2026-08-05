"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { AlertTriangle, Boxes, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/store/price";
import { saveProduct } from "@/actions/admin";
import { cn } from "@/lib/utils";

type Row = { id: string; name: string; sku: string; stock: number; lowStockThreshold: number; price: number; image: string | null; soldCount: number };

export function InventoryTable({ products }: { products: Row[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const lowStock = products.filter((p) => p.stock <= p.lowStockThreshold);
  const outOfStock = products.filter((p) => p.stock <= 0);
  const healthy = products.filter((p) => p.stock > p.lowStockThreshold);

  function updateStock(id: string, stock: number) {
    if (stock < 0) return;
    startTransition(async () => {
      const p = products.find((x) => x.id === id);
      if (!p) return;
      const res = await saveProduct(
        { name: p.name, slug: "", sku: p.sku, price: p.price, stock, status: "ACTIVE", images: [{ url: p.image ?? "" }] },
        id
      );
      if (res.ok) {
        toast.success("Stock updated");
        router.refresh();
      } else toast.error(res.message || "Failed");
    });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Healthy", count: healthy.length, tone: "text-emerald-500" },
          { label: "Low stock", count: lowStock.length, tone: "text-amber-500" },
          { label: "Out of stock", count: outOfStock.length, tone: "text-red-500" },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center gap-3 p-5">
              <Boxes className={`h-5 w-5 ${s.tone}`} />
              <div>
                <p className={cn("font-heading text-2xl font-bold", s.tone)}>{s.count}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {products.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image || "/placeholder.png"} alt={p.name} className="h-full w-full object-cover" loading="lazy" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.sku} · {p.soldCount} sold · <Price value={p.price} /></p>
                </div>
                {p.stock <= 0 && (
                  <span className="flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-500">
                    <AlertTriangle className="h-3 w-3" /> Out of stock
                  </span>
                )}
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => updateStock(p.id, p.stock - 1)} disabled={pending || p.stock <= 0}>−</Button>
                  <Input
                    type="number"
                    value={p.stock}
                    onChange={(e) => updateStock(p.id, Number(e.target.value))}
                    disabled={pending}
                    className={cn("h-8 w-20 text-center", p.stock <= p.lowStockThreshold && p.stock > 0 && "border-amber-500 text-amber-600", p.stock <= 0 && "border-red-500 text-red-600")}
                  />
                  <Button variant="outline" size="sm" onClick={() => updateStock(p.id, p.stock + 1)} disabled={pending}>+</Button>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link href={`/admin/products/${p.id}/edit`}>Edit</Link>
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
