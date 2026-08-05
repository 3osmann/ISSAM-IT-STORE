"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, ClipboardList, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Price } from "@/components/store/price";
import { orderStatusBadge } from "@/lib/utils";
import { cn } from "@/lib/utils";

type Row = {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  total: number;
  createdAt: Date;
  email: string;
  items: { name: string; image: string | null; quantity: number }[];
};

const FILTERS = ["ALL", "PENDING", "CONFIRMED", "PREPARING", "SHIPPING", "DELIVERED", "CANCELLED", "REFUNDED"];

export function OrdersTable({ orders }: { orders: Row[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = searchParams.get("status") || "ALL";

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
                router.push(`/admin/orders?${sp.toString()}`);
              }}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition",
                current === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/70"
              )}
            >
              {f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search order / email…"
            className="pl-9"
            defaultValue={searchParams.get("q") ?? ""}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const sp = new URLSearchParams(searchParams.toString());
                const v = (e.target as HTMLInputElement).value.trim();
                if (v) sp.set("q", v);
                else sp.delete("q");
                router.push(`/admin/orders?${sp.toString()}`);
              }
            }}
          />
        </div>
      </div>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-20 text-center">
            <ClipboardList className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground">No orders found.</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {orders.map((o) => (
                <Link key={o.id} href={`/admin/orders/${o.id}`} className="flex items-center gap-4 px-5 py-4 transition hover:bg-muted/50">
                  <div className="flex -space-x-2">
                    {o.items.slice(0, 3).map((i, j) => (
                      <div key={j} className="h-10 w-10 overflow-hidden rounded-lg border-2 border-background bg-muted">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={i.image || "/placeholder.png"} alt={i.name} className="h-full w-full object-cover" loading="lazy" />
                      </div>
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-sm font-bold">#{o.orderNumber}</p>
                    <p className="truncate text-xs text-muted-foreground">{o.email}</p>
                  </div>
                  <span className="hidden text-xs text-muted-foreground lg:inline">{o.paymentMethod}</span>
                  <Badge variant={orderStatusBadge(o.status)}>{o.status.replace(/_/g, " ").toLowerCase()}</Badge>
                  <Price value={o.total} className="w-24 text-right text-sm font-semibold" />
                  <span className="hidden text-xs text-muted-foreground md:inline">{new Date(o.createdAt).toLocaleDateString()}</span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
