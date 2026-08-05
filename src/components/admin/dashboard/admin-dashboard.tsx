"use client";

import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  ClipboardList,
  Clock,
  Mail,
  Package,
  ShoppingBag,
  Star,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Price } from "@/components/store/price";
import { orderStatusBadge } from "@/lib/utils";

type DashboardData = {
  stats: {
    revenue: number;
    revenueChange: number;
    orders: number;
    pendingOrders: number;
    customers: number;
    products: number;
    lowStock: number;
    messages: number;
    reviews: number;
  };
  series: { month: string; revenue: number; orders: number }[];
  recentOrders: { id: string; orderNumber: string; status: string; total: number; createdAt: Date; email: string; items: { name: string; image: string | null; quantity: number }[] }[];
};

export function AdminDashboard({ stats, series, recentOrders }: DashboardData) {
  const cards = [
    { label: "Total Revenue", value: stats.revenue, icon: Banknote, color: "text-emerald-500 bg-emerald-500/10", href: "/admin/orders", format: "currency" as const },
    { label: "Total Orders", value: stats.orders, icon: ShoppingBag, color: "text-blue-500 bg-blue-500/10", href: "/admin/orders" },
    { label: "Customers", value: stats.customers, icon: Users, color: "text-violet-500 bg-violet-500/10", href: "/admin/customers" },
    { label: "Products", value: stats.products, icon: Package, color: "text-cyan-500 bg-cyan-500/10", href: "/admin/products" },
  ];

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c, i) => (
          <motion.div key={c.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Link href={c.href} className="block">
              <Card className="transition hover:border-primary/40 hover:shadow-glow">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${c.color}`}>
                    <c.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{c.label}</p>
                    <p className="font-heading text-2xl font-bold">
                      {c.format === "currency" ? <Price value={stats.revenue} /> : c.value.toLocaleString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Alerts row */}
      <div className="grid gap-4 lg:grid-cols-3">
        {[
          { label: "Pending orders", value: stats.pendingOrders, icon: Clock, href: "/admin/orders", tone: "text-amber-500 bg-amber-500/10" },
          { label: "Low stock items", value: stats.lowStock, icon: AlertTriangle, href: "/admin/inventory", tone: "text-red-500 bg-red-500/10" },
          { label: "Unread messages", value: stats.messages, icon: Mail, href: "/admin/messages", tone: "text-blue-500 bg-blue-500/10" },
        ].map((a) => (
          <Link key={a.label} href={a.href}>
            <Card className="transition hover:border-primary/40">
              <CardContent className="flex items-center gap-4 p-5">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${a.tone}`}>
                  <a.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-heading text-xl font-bold">{a.value}</p>
                  <p className="text-xs text-muted-foreground">{a.label}</p>
                </div>
                <ArrowRight className="ms-auto h-4 w-4 text-muted-foreground" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Chart */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Revenue — last 6 months</CardTitle>
          <Badge variant={stats.revenueChange >= 0 ? "success" : "destructive"}>
            {stats.revenueChange >= 0 ? "+" : ""}{stats.revenueChange}%
          </Badge>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12 }}
                formatter={(value: number) => `$${value.toLocaleString()}`}
              />
              <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent orders */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Orders</CardTitle>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/orders">View all <ArrowRight className="ms-1 h-3 w-3" /></Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {recentOrders.map((o) => (
              <Link key={o.id} href={`/admin/orders/${o.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-muted/50">
                <div className="flex -space-x-2">
                  {o.items.slice(0, 3).map((i, j) => (
                    <div key={j} className="h-9 w-9 overflow-hidden rounded-lg border-2 border-background bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={i.image || "/placeholder.png"} alt={i.name} className="h-full w-full object-cover" loading="lazy" />
                    </div>
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">#{o.orderNumber}</p>
                  <p className="truncate text-xs text-muted-foreground">{o.email}</p>
                </div>
                <Badge variant={orderStatusBadge(o.status)}>{o.status.replace(/_/g, " ").toLowerCase()}</Badge>
                <Price value={o.total} className="w-24 text-right text-sm font-semibold" />
                <span className="hidden text-xs text-muted-foreground sm:inline">{new Date(o.createdAt).toLocaleDateString()}</span>
              </Link>
            ))}
            {recentOrders.length === 0 && (
              <div className="flex flex-col items-center py-16 text-center">
                <ClipboardList className="mb-3 h-10 w-10 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No orders yet.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
