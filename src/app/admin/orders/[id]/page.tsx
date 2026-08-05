import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { OrderDetailAdmin } from "@/components/admin/orders/order-detail";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, statusHistory: { orderBy: { changedAt: "desc" } } },
  });
  if (!order) notFound();

  const address = (order.shippingAddress ?? {}) as Record<string, unknown>;

  return (
    <OrderDetailAdmin
      order={{
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        email: order.email,
        name: order.name,
        phone: order.phone,
        subtotal: Number(order.subtotal),
        discount: Number(order.discount),
        shippingCost: Number(order.shippingCost),
        tax: Number(order.tax),
        total: Number(order.total),
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        couponCode: order.couponCode,
        notes: order.notes,
        createdAt: order.createdAt,
        address,
        items: order.items.map((i) => ({ id: i.id, name: i.name, image: i.image, quantity: i.quantity, price: Number(i.price) })),
        history: order.statusHistory.map((h) => ({ status: h.status, note: h.note, changedAt: h.changedAt })),
      }}
    />
  );
}
