import { OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateOrderNumber } from "@/lib/utils";
import { sendEmail, orderConfirmationEmail, adminOrderNotificationEmail, orderStatusEmail } from "@/lib/email/templates";
import { sendWhatsApp, whatsappMessages, notifyOwner } from "@/lib/whatsapp";
import { getSettings } from "@/lib/settings";

/**
 * Order service — full lifecycle:
 *   placeOrder → DB save → emails → WhatsApp → stock update → stats
 *   updateOrderStatus → history + notifications
 */

export type PlaceOrderInput = {
  email: string;
  name?: string | null;
  phone?: string | null;
  userId?: string | null;
  items: Array<{ productId: string; quantity: number; price: number; options?: unknown; name?: string; sku?: string; image?: string }>;
  shippingAddress: Record<string, unknown>;
  shippingMethod?: string;
  shippingCost: number;
  paymentMethod: "COD" | "STRIPE" | "PAYPAL";
  stripePaymentId?: string;
  couponCode?: string | null;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  notes?: string | null;
};

async function nextOrderNumber(): Promise<string> {
  const last = await prisma.order.findFirst({ orderBy: { createdAt: "desc" }, select: { orderNumber: true } });
  const seq = last ? (Number(last.orderNumber.split("-").pop()) || 0) + 1 : 1;
  return generateOrderNumber(seq);
}

/**
 * Create an order and trigger all downstream notifications.
 * Runs inside a transaction for consistency.
 */
export async function placeOrder(input: PlaceOrderInput) {
  const orderNumber = await nextOrderNumber();

  const order = await prisma.$transaction(async (tx) => {
    // Validate + load product snapshots, decrement stock
    const productIds = input.items.map((i) => i.productId);
    const products = await tx.product.findMany({
      where: { id: { in: productIds } },
      include: { images: { orderBy: { position: "asc" } } },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));

    for (const item of input.items) {
      const product = productMap.get(item.productId);
      if (!product) throw new Error(`Product ${item.productId} not found`);
      if (product.stock < item.quantity) {
        throw new Error(`"${product.name}" is out of stock (only ${product.stock} available)`);
      }
    }

    const orderItems = input.items.map((item) => {
      const product = productMap.get(item.productId)!;
      return {
        productId: item.productId,
        name: item.name || product.name,
        sku: item.sku || product.sku,
        image: item.image || product.images[0]?.url || null,
        price: new Prisma.Decimal(item.price),
        quantity: item.quantity,
        options: (item.options as Prisma.InputJsonValue) ?? undefined,
      };
    });

    const created = await tx.order.create({
      data: {
        orderNumber,
        status: OrderStatus.PENDING,
        email: input.email,
        name: input.name,
        phone: input.phone,
        userId: input.userId,
        subtotal: new Prisma.Decimal(input.subtotal),
        discount: new Prisma.Decimal(input.discount),
        shippingCost: new Prisma.Decimal(input.shippingCost),
        tax: new Prisma.Decimal(input.tax),
        total: new Prisma.Decimal(input.total),
        couponCode: input.couponCode,
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentMethod === "COD" ? PaymentStatus.PENDING : PaymentStatus.PAID,
        stripePaymentId: input.stripePaymentId,
        notes: input.notes,
        shippingAddress: input.shippingAddress as Prisma.InputJsonValue,
        items: { create: orderItems },
        statusHistory: { create: { status: OrderStatus.PENDING, note: "Order placed" } },
      },
      include: { items: true },
    });

    // Decrement stock & bump sold counts
    for (const item of input.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: { decrement: item.quantity },
          soldCount: { increment: item.quantity },
        },
      });
    }

    // Coupon usage
    if (input.couponCode) {
      await tx.coupon.updateMany({
        where: { code: input.couponCode },
        data: { usedCount: { increment: 1 } },
      });
    }

    return created;
  });

  // ---------------------------------------------------------- notifications
  const settings = await getSettings();
  const site = settings.site as { name: string } | undefined;
  const appName = site?.name || "ISSAM IT STORE";

  const fullOrder = { ...order } as typeof order & { name?: string | null };
  void fullOrder;

  // 1. Customer confirmation email
  await sendEmail(order.email, `Order Confirmation #${order.orderNumber} — ${appName}`, orderConfirmationEmail(order).html);

  // 2. Admin notification email
  const adminEmail = (settings.contact as { email?: string } | undefined)?.email || process.env.ADMIN_EMAIL;
  if (adminEmail) await sendEmail(adminEmail, adminOrderNotificationEmail(order).subject, adminOrderNotificationEmail(order).html);

  // 3. WhatsApp to customer
  await sendWhatsApp(order.phone || "", whatsappMessages.orderConfirmation(order)).catch(() => {});

  // 4. WhatsApp to owner
  await notifyOwner(whatsappMessages.newOrderAdmin(order)).catch(() => {});

  // 5. In-app notification for user
  if (input.userId) {
    await prisma.notification.create({
      data: {
        userId: input.userId,
        title: "Order Placed",
        message: `Your order #${order.orderNumber} has been received.`,
        type: "order",
        link: `/account/orders/${order.id}`,
      },
    });
  }

  return order;
}

/** Update order status and broadcast shipping/delivery updates. */
export async function updateOrderStatus(orderId: string, status: OrderStatus, note?: string, actorId?: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new Error("Order not found");

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: {
      status,
      paymentStatus: status === OrderStatus.REFUNDED ? PaymentStatus.REFUNDED : order.paymentStatus,
      statusHistory: { create: { status, note: note || undefined } },
    },
  });

  const label = status.replace(/_/g, " ").toLowerCase();
  await sendEmail(order.email, orderStatusEmail(order, label).subject, orderStatusEmail(order, label).html);

  if (status === OrderStatus.SHIPPING) {
    await sendWhatsApp(order.phone || "", whatsappMessages.shippingUpdate(order)).catch(() => {});
  }
  if (status === OrderStatus.DELIVERED) {
    await sendWhatsApp(order.phone || "", whatsappMessages.delivered(order)).catch(() => {});
  }

  if (order.userId) {
    await prisma.notification.create({
      data: {
        userId: order.userId,
        title: "Order Update",
        message: `Your order #${order.orderNumber} is now ${label}.`,
        type: "order",
        link: `/account/orders/${order.id}`,
      },
    });
  }

  await prisma.auditLog.create({
    data: {
      action: "order.status_update",
      entity: "Order",
      entityId: orderId,
      meta: { from: order.status, to: status, note },
      userId: actorId,
    },
  });

  return updated;
}

/** Check for low-stock products and alert the owner once per run. */
export async function alertLowStock(threshold = 5): Promise<void> {
  const low = await prisma.product.findMany({
    where: { status: "ACTIVE", stock: { lte: threshold } },
    select: { name: true, stock: true, sku: true },
    take: 20,
  });
  if (low.length > 0) {
    await notifyOwner(whatsappMessages.lowStockAlert(low)).catch(() => {});
  }
}

/** Validate a coupon against the cart subtotal. */
export async function validateCoupon(code: string, subtotal: number) {
  const coupon = await prisma.coupon.findUnique({ where: { code: code.trim().toUpperCase() } });
  if (!coupon || !coupon.isActive) return { valid: false, reason: "invalid" };
  if (coupon.expiresAt && coupon.expiresAt < new Date()) return { valid: false, reason: "expired" };
  if (coupon.startsAt && coupon.startsAt > new Date()) return { valid: false, reason: "not_started" };
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) return { valid: false, reason: "limit" };
  if (coupon.minOrder && subtotal < Number(coupon.minOrder)) return { valid: false, reason: "min_order" };

  let discount = 0;
  if (coupon.type === "PERCENTAGE") {
    discount = (subtotal * Number(coupon.value)) / 100;
  } else if (coupon.type === "FIXED") {
    discount = Number(coupon.value);
  }
  if (coupon.maxDiscount && discount > Number(coupon.maxDiscount)) discount = Number(coupon.maxDiscount);
  discount = Math.min(discount, subtotal);

  return { valid: true, coupon, discount };
}
