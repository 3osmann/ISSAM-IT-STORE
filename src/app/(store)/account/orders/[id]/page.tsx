import { notFound } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/server";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n";
import { resolveLocale } from "@/lib/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/store/price";
import { orderStatusBadge } from "@/lib/utils";
import { OrderTimeline } from "@/components/account/order-timeline";

const ORDER_STATUSES = ["PENDING", "CONFIRMED", "PREPARING", "SHIPPING", "DELIVERED", "CANCELLED", "REFUNDED"];

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ locale?: string }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const locale = resolveLocale(sp.locale);
  const t = await getDictionary(locale);
  const user = await getCurrentUser();
  if (!user) return null;

  const order = await prisma.order.findFirst({
    where: { id, userId: user.id },
    include: { items: true, statusHistory: { orderBy: { changedAt: "asc" } } },
  });
  if (!order) notFound();

  const address = (order.shippingAddress ?? {}) as Record<string, unknown>;
  const currentIndex = ORDER_STATUSES.indexOf(order.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ms-3">
            <Link href="/account/orders">← {t.account.orders}</Link>
          </Button>
          <h1 className="mt-1 font-heading text-2xl font-bold">{t.account.orderDetails}</h1>
          <p className="mt-1 font-mono text-sm text-muted-foreground">#{order.orderNumber}</p>
        </div>
        <Badge variant={orderStatusBadge(order.status)} className="px-3 py-1">{(t.order as Record<string, string>)[order.status.toLowerCase()]}</Badge>
      </div>

      <OrderTimeline history={order.statusHistory} currentIndex={currentIndex} status={order.status} />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Items */}
        <div className="glass-card space-y-3 p-6 lg:col-span-2">
          <h2 className="font-heading text-lg font-bold">{t.order.items}</h2>
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 border-b pb-3 last:border-0 last:pb-0">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image || "/placeholder.png"} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
              </div>
              <div className="flex-1">
                <p className="font-medium">{item.name}</p>
                <p className="text-xs text-muted-foreground">{t.common.quantity}: {item.quantity} × <Price value={Number(item.price)} /></p>
              </div>
              <Price value={Number(item.price) * item.quantity} className="font-semibold" />
            </div>
          ))}

          <div className="space-y-2 pt-3 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">{t.common.subtotal}</span><Price value={Number(order.subtotal)} /></div>
            {Number(order.discount) > 0 && (
              <div className="flex justify-between text-emerald-600"><span>{t.common.discount}</span><span>-<Price value={Number(order.discount)} /></span></div>
            )}
            <div className="flex justify-between"><span className="text-muted-foreground">{t.common.shipping}</span><span>{Number(order.shippingCost) === 0 ? t.common.free : <Price value={Number(order.shippingCost)} />}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">{t.common.tax}</span><Price value={Number(order.tax)} /></div>
            <div className="flex justify-between border-t pt-2 text-base font-bold"><span>{t.common.total}</span><Price value={Number(order.total)} className="text-primary" /></div>
          </div>
        </div>

        {/* Info */}
        <div className="space-y-4">
          <div className="glass-card p-5">
            <h3 className="mb-2 font-heading text-sm font-bold uppercase tracking-wider text-muted-foreground">{t.checkout.shippingAddress}</h3>
            <p className="text-sm">{String(address.fullName ?? "")}</p>
            <p className="text-sm text-muted-foreground">{String(address.addressLine1 ?? "")}</p>
            {Boolean(address.addressLine2) && <p className="text-sm text-muted-foreground">{String(address.addressLine2)}</p>}
            <p className="text-sm text-muted-foreground">{String(address.city ?? "")} {String(address.postalCode ?? "")}</p>
            <p className="text-sm text-muted-foreground">{String(address.country ?? "")}</p>
            {Boolean(address.phone) && <p className="mt-1 text-sm text-muted-foreground">📞 {String(address.phone)}</p>}
          </div>

          <div className="glass-card p-5">
            <h3 className="mb-2 font-heading text-sm font-bold uppercase tracking-wider text-muted-foreground">{t.order.payment}</h3>
            <p className="text-sm">{order.paymentMethod === "COD" ? t.order.cod : order.paymentMethod}</p>
            <p className="text-sm text-muted-foreground">{order.paymentStatus === "PAID" ? t.order.paid : t.order.unpaid}</p>
          </div>

          <Button asChild className="w-full" size="sm">
            <a href={`/api/invoices/${order.id}`} download>{t.order.downloadInvoice}</a>
          </Button>
        </div>
      </div>
    </div>
  );
}
