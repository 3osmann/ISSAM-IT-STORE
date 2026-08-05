"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Bell, Heart, Package, ShoppingBag, Star, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useT } from "@/components/providers/locale-provider";
import { Price } from "@/components/store/price";
import { orderStatusBadge } from "@/lib/utils";

export type DashboardData = {
  user: { name: string; email: string; image: string | null; createdAt: Date };
  stats: { orders: number; wishlist: number; notifications: number; reviews: number; spent: number };
  recentOrders: { id: string; orderNumber: string; total: number; status: string; createdAt: Date }[];
};

export function AccountDashboard({ user, stats, recentOrders }: DashboardData) {
  const t = useT();

  const cards = [
    { label: t("admin.totalOrders"), value: stats.orders, icon: Package, href: "/account/orders" },
    { label: t("admin.totalCustomers"), value: stats.wishlist, icon: Heart, href: "/account/wishlist" },
    { label: t("account.notifications"), value: stats.notifications, icon: Bell, href: "/account/notifications" },
    { label: t("account.reviews"), value: stats.reviews, icon: Star, href: "/account/reviews" },
  ];

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card relative overflow-hidden p-6 sm:p-8">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-2xl" />
        <p className="text-sm text-muted-foreground">
          {t("common.welcome")} back 👋
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold">{user.name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("account.memberSince").replace("{date}", new Date(user.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" }))}
        </p>

        <div className="mt-6 flex items-center gap-3 rounded-xl bg-emerald-500/10 px-4 py-3 text-emerald-600">
          <Wallet className="h-5 w-5" />
          <span className="text-sm font-semibold">Total spent: <Price value={stats.spent} /></span>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link href={c.href} className="glass-card flex items-center gap-4 p-5 transition hover:border-primary/40 hover:shadow-glow">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <c.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-heading text-2xl font-bold">{c.value}</p>
                <p className="text-xs text-muted-foreground">{c.label}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold">{t("account.orders")}</h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/account/orders">
              {t("common.viewAll")} <ArrowRight className="ms-1 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {recentOrders.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center">
            <ShoppingBag className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">{t("account.noOrders")}</p>
            <Button asChild className="mt-4">
              <Link href="/products">{t("cart.startShopping")}</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {recentOrders.map((o) => (
              <Link key={o.id} href={`/account/orders/${o.id}`} className="flex items-center justify-between rounded-xl border p-4 transition hover:border-primary/40 hover:bg-muted/50">
                <div>
                  <p className="font-mono text-sm font-bold">#{o.orderNumber}</p>
                  <p className="text-xs text-muted-foreground">{new Date(o.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant={orderStatusBadge(o.status)}>{t(`order.${o.status.toLowerCase()}`)}</Badge>
                  <Price value={o.total} className="font-semibold" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
