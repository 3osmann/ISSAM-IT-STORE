import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { OrdersTable } from "@/components/admin/orders/orders-table";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const where: Prisma.OrderWhereInput = {};
  if (sp.status && sp.status !== "ALL") where.status = sp.status as never;
  if (sp.q) {
    where.OR = [
      { orderNumber: { contains: sp.q, mode: "insensitive" as const } },
      { email: { contains: sp.q, mode: "insensitive" as const } },
    ];
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { items: { select: { name: true, image: true, quantity: true } } },
  });

  return (
    <OrdersTable
      orders={orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        paymentMethod: o.paymentMethod,
        total: Number(o.total),
        createdAt: o.createdAt,
        email: o.email,
        items: o.items.map((i) => ({ name: i.name, image: i.image, quantity: i.quantity })),
      }))}
    />
  );
}
