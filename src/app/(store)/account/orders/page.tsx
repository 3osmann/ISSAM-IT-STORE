import { getCurrentUser } from "@/lib/server";
import { prisma } from "@/lib/prisma";
import { OrdersList } from "@/components/account/orders-list";

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { items: { select: { id: true, name: true, image: true, quantity: true, price: true } } },
  });

  return (
    <OrdersList
      orders={orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        total: Number(o.total),
        createdAt: o.createdAt,
        items: o.items.map((i) => ({ name: i.name, image: i.image, quantity: i.quantity })),
      }))}
    />
  );
}
