import { prisma } from "@/lib/prisma";
import { AdminDashboard } from "@/components/admin/dashboard/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [orders, revenue, lastRevenue, customers, products, pendingOrders, lowStock, messages, reviews, recentOrders, monthly] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { total: true } }),
    prisma.order.aggregate({ _sum: { total: true }, where: { createdAt: { lt: monthStart } } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.product.count({ where: { stock: { lte: 5 } } }),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.review.count({ where: { status: "PENDING" } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { items: { select: { name: true, image: true, quantity: true } } } }),
    prisma.order.groupBy({
      by: ["createdAt"],
      where: { createdAt: { gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) } },
      _sum: { total: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const monthRevenue = monthly.reduce((a, m) => a + Number(m._sum.total ?? 0), 0);
  const lastTotal = Number(lastRevenue._sum.total ?? 0);
  const revenueChange = lastTotal > 0 ? Math.round(((monthRevenue - lastTotal) / lastTotal) * 100) : 0;

  // Build a per-month series for the chart
  const series: { month: string; revenue: number; orders: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleDateString("en-US", { month: "short" });
    const rev = monthly.filter((m) => m.createdAt.getMonth() === d.getMonth() && m.createdAt.getFullYear() === d.getFullYear()).reduce((a, m) => a + Number(m._sum.total ?? 0), 0);
    series.push({ month: label, revenue: rev, orders: 0 });
  }

  return (
    <AdminDashboard
      stats={{
        revenue: Number(revenue._sum.total ?? 0),
        revenueChange,
        orders,
        pendingOrders,
        customers,
        products,
        lowStock,
        messages,
        reviews,
      }}
      series={series}
      recentOrders={recentOrders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        total: Number(o.total),
        createdAt: o.createdAt,
        email: o.email,
        items: o.items.map((i) => ({ name: i.name, image: i.image, quantity: i.quantity })),
      }))}
    />
  );
}
