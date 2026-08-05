import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "@/lib/validations";
import { placeOrder, validateCoupon } from "@/lib/orders";
import { getShippingMethods, getSettings } from "@/lib/settings";
import { rateLimit, ipKey } from "@/lib/rate-limit";

/**
 * POST /api/orders — create an order.
 * Server-side totals are recomputed (never trusts client prices).
 */
export async function POST(req: Request) {
  const allowed = await rateLimit(ipKey(req, "order"), 5, 60_000);
  if (!allowed) return NextResponse.json({ message: "Too many requests. Please slow down." }, { status: 429 });

  const session = await getServerSession(authOptions);

  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: parsed.error.errors[0]?.message || "Invalid input" }, { status: 400 });
    }
    const input = parsed.data;

    // Validate cart items from the request (ids + quantities)
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ message: "Your cart is empty." }, { status: 400 });
    }
    const itemIds = body.items.map((i: { productId: string }) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: itemIds }, status: "ACTIVE" },
      include: { images: { orderBy: { position: "asc" }, take: 1 } },
    });
    if (products.length !== itemIds.length) {
      return NextResponse.json({ message: "Some items are no longer available." }, { status: 400 });
    }

    // Recompute subtotal from the DB
    let subtotal = 0;
    const items = body.items.map((item: { productId: string; quantity: number; options?: unknown }) => {
      const product = products.find((p) => p.id === item.productId)!;
      const qty = Math.max(1, Math.min(item.quantity, product.stock));
      const price = Number(product.flashDealPrice ?? product.price);
      subtotal += price * qty;
      return {
        productId: product.id,
        quantity: qty,
        price,
        options: item.options,
        name: product.name,
        sku: product.sku,
        image: product.images[0]?.url ?? null,
      };
    });

    // Shipping
    const methods = await getShippingMethods();
    const settings = await getSettings();
    const shippingConfig = settings.shipping as { freeShippingAbove?: number; enabled?: boolean };
    const method = methods.find((m) => m.name === input.shippingMethod) ?? methods[0];
    let shippingCost = method?.price ?? 0;
    if (shippingConfig?.freeShippingAbove && subtotal >= shippingConfig.freeShippingAbove) shippingCost = 0;

    // Tax
    const taxConfig = settings.taxes as { enabled?: boolean; rate?: number };
    const tax = taxConfig?.enabled ? Math.round((subtotal - 0) * (taxConfig.rate ?? 0) * 100) / 100 : 0;

    // Coupon
    let discount = 0;
    if (input.couponCode) {
      const result = await validateCoupon(input.couponCode, subtotal);
      if (!result.valid) return NextResponse.json({ message: `Coupon ${input.couponCode} is invalid or expired.` }, { status: 400 });
      discount = result.discount ?? 0;
    }

    const total = Math.max(0, Math.round((subtotal - discount + shippingCost + tax) * 100) / 100);

    const order = await placeOrder({
      email: input.email,
      name: input.name,
      phone: input.phone,
      userId: session?.user?.id ?? null,
      items,
      shippingAddress: {
        fullName: input.name,
        addressLine1: input.addressLine1,
        addressLine2: input.addressLine2 || undefined,
        city: input.city,
        state: input.state || undefined,
        country: input.country,
        postalCode: input.postalCode || undefined,
        phone: input.phone,
      },
      shippingMethod: method?.name ?? input.shippingMethod,
      shippingCost,
      paymentMethod: input.paymentMethod.toUpperCase() as "COD" | "STRIPE" | "PAYPAL",
      couponCode: input.couponCode,
      subtotal,
      discount,
      tax,
      total,
      notes: input.notes,
    });

    return NextResponse.json({ ok: true, orderId: order.id, orderNumber: order.orderNumber, total });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Something went wrong.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

/** GET /api/orders?order=ORDER_NUMBER&email= — public order tracking. */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderNumber = searchParams.get("order");
  const email = searchParams.get("email");
  if (!orderNumber || !email) return NextResponse.json({ error: "Missing order or email" }, { status: 400 });

  try {
    const order = await prisma.order.findFirst({
      where: { orderNumber, email },
      include: { items: true, statusHistory: { orderBy: { changedAt: "desc" } } },
    });
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    return NextResponse.json({
      orderNumber: order.orderNumber,
      status: order.status,
      total: Number(order.total),
      createdAt: order.createdAt,
      items: order.items,
      history: order.statusHistory,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}
