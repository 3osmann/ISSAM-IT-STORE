import { getCurrentUser } from "@/lib/server";
import { prisma } from "@/lib/prisma";
import { AccountDashboard } from "@/components/account/account-dashboard";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [orders, wishlistCount, notificationsCount, reviewsCount] = await Promise.all([
    prisma.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 5, select: { id: true, orderNumber: true, total: true, status: true, createdAt: true } }),
    prisma.wishlistItem.count({ where: { userId: user.id } }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
    prisma.review.count({ where: { userId: user.id } }),
  ]);

  const totals = orders.reduce((a, o) => a + Number(o.total), 0);

  return (
    <AccountDashboard
      user={{ name: user.name, email: user.email, image: user.image, createdAt: user.createdAt }}
      stats={{ orders: orders.length, wishlist: wishlistCount, notifications: notificationsCount, reviews: reviewsCount, spent: totals }}
      recentOrders={orders.map((o) => ({ id: o.id, orderNumber: o.orderNumber, total: Number(o.total), status: o.status, createdAt: o.createdAt }))}
    />
  );
}
