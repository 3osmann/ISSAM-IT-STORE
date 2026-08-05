"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, PackageOpen, RefreshCw, Download } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/store/price";
import { useT } from "@/components/providers/locale-provider";
import { orderStatusBadge } from "@/lib/utils";
import { reorder } from "@/actions/account";

type OrderItem = { name: string; image: string | null; quantity: number };
export type OrdersListData = {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: Date;
  items: OrderItem[];
}[];

export function OrdersList({ orders }: { orders: OrdersListData }) {
  const t = useT();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleReorder(orderId: string) {
    startTransition(async () => {
      const res = await reorder(orderId);
      if (res.ok) {
        toast.success(`New order placed: ${res.orderNumber}`);
        router.refresh();
      } else {
        toast.error(res.message || t("errors.generic"));
      }
    });
  }

  if (!orders.length) {
    return (
      <div className="glass-card flex flex-col items-center py-20 text-center">
        <PackageOpen className="mb-4 h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">{t("account.noOrders")}</p>
        <Button asChild className="mt-6">
          <Link href="/products">
            {t("cart.startShopping")} <ArrowRight className="ms-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="font-heading text-2xl font-bold">{t("account.orders")}</h1>
      {orders.map((order, i) => (
        <motion.div
          key={order.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.04 }}
          className="glass-card p-5"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-base font-bold">#{order.orderNumber}</p>
              <p className="text-xs text-muted-foreground">
                {t("order.placeOn").replace("{date}", new Date(order.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" }))}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={orderStatusBadge(order.status)}>{t(`order.${order.status.toLowerCase()}`)}</Badge>
              <Price value={order.total} className="font-heading font-bold" />
            </div>
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            {order.items.slice(0, 4).map((item, j) => (
              <div key={j} className="relative h-14 w-14 overflow-hidden rounded-lg bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image || "/placeholder.png"} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
                {j === 3 && order.items.length > 4 && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-xs font-bold text-white">
                    +{order.items.length - 3}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link href={`/account/orders/${order.id}`}>
                {t("account.viewOrder")} <ArrowRight className="ms-1 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href={`/api/invoices/${order.id}`} download>
                <Download className="me-1 h-4 w-4" /> {t("order.downloadInvoice")}
              </a>
            </Button>
            <Button size="sm" variant="ghost" onClick={() => handleReorder(order.id)} disabled={pending}>
              <RefreshCw className="me-1 h-4 w-4" /> {t("account.reorder")}
            </Button>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
