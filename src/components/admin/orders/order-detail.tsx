"use client";

import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";
import { ArrowLeft, Check, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Price } from "@/components/store/price";
import { orderStatusBadge } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { updateOrderStatusAction } from "@/actions/admin";

type OrderData = {
  id: string;
  orderNumber: string;
  status: string;
  email: string;
  name: string | null;
  phone: string | null;
  subtotal: number;
  discount: number;
  shippingCost: number;
  tax: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  couponCode: string | null;
  notes: string | null;
  createdAt: Date;
  address: Record<string, unknown>;
  items: { id: string; name: string; image: string | null; quantity: number; price: number }[];
  history: { status: string; note: string | null; changedAt: Date }[];
};

const STATUSES = ["PENDING", "CONFIRMED", "PREPARING", "SHIPPING", "DELIVERED", "CANCELLED", "REFUNDED"];

export function OrderDetailAdmin({ order }: { order: OrderData }) {
  const [pending, startTransition] = useTransition();

  function setStatus(status: string, note?: string) {
    startTransition(async () => {
      const res = await updateOrderStatusAction(order.id, status as never, note);
      if (res.ok) toast.success(`Order marked as ${status}`);
      else toast.error(res.message || "Failed");
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ms-3">
            <Link href="/admin/orders"><ArrowLeft className="me-1 h-4 w-4" /> Orders</Link>
          </Button>
          <h1 className="mt-1 font-heading text-2xl font-bold">#{order.orderNumber}</h1>
          <p className="text-sm text-muted-foreground">
            {new Date(order.createdAt).toLocaleString()} · {order.email}
          </p>
        </div>
        <Badge variant={orderStatusBadge(order.status)} className="px-3 py-1">{order.status.replace(/_/g, " ").toLowerCase()}</Badge>
      </div>

      {/* Status changer */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Update Status</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <button
              key={s}
              disabled={pending}
              onClick={() => setStatus(s)}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-semibold transition",
                order.status === s
                  ? "bg-primary text-primary-foreground shadow-glow"
                  : "bg-muted text-muted-foreground hover:bg-muted/70"
              )}
            >
              {s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Items</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 border-b pb-3 last:border-0">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image || "/placeholder.png"} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">Qty: {item.quantity} × <Price value={item.price} /></p>
                </div>
                <Price value={item.price * item.quantity} className="text-sm font-semibold" />
              </div>
            ))}

            <div className="space-y-2 pt-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><Price value={order.subtotal} /></div>
              {order.discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-<Price value={order.discount} /></span></div>}
              <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{order.shippingCost === 0 ? "Free" : <Price value={order.shippingCost} />}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><Price value={order.tax} /></div>
              <Separator />
              <div className="flex justify-between text-base font-bold"><span>Total</span><Price value={order.total} className="text-primary" /></div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Customer</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="font-semibold">{order.name || "—"}</p>
              <p className="text-muted-foreground">{order.email}</p>
              {order.phone && <p className="text-muted-foreground">📞 {order.phone}</p>}
              <Separator />
              <p className="text-muted-foreground">Payment: {order.paymentMethod}</p>
              <p className="text-muted-foreground">Status: {order.paymentStatus}</p>
              {order.couponCode && <p className="text-muted-foreground">Coupon: <span className="uppercase font-semibold">{order.couponCode}</span></p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Shipping Address</CardTitle></CardHeader>
            <CardContent className="space-y-1 text-sm text-muted-foreground">
              <p>{String(order.address.fullName ?? "")}</p>
              <p>{String(order.address.addressLine1 ?? "")}</p>
              {Boolean(order.address.addressLine2) && <p>{String(order.address.addressLine2)}</p>}
              <p>{String(order.address.city ?? "")} {String(order.address.postalCode ?? "")}</p>
              <p>{String(order.address.country ?? "")}</p>
            </CardContent>
          </Card>

          {order.notes && (
            <Card>
              <CardHeader><CardTitle className="text-base">Notes</CardTitle></CardHeader>
              <CardContent className="text-sm text-muted-foreground">{order.notes}</CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle className="text-base">History</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {order.history.map((h, i) => (
                <div key={i} className="flex items-start gap-2 text-sm">
                  <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Check className="h-3 w-3" />
                  </div>
                  <div>
                    <p className="font-medium">{h.status.replace(/_/g, " ").toLowerCase()}</p>
                    {h.note && <p className="text-xs text-muted-foreground">{h.note}</p>}
                    <p className="text-xs text-muted-foreground">{new Date(h.changedAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
