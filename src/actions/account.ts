"use server";

import { revalidatePath } from "next/cache";
import { compare, hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/server";
import { profileSchema, changePasswordSchema, addressSchema } from "@/lib/validations";
import { placeOrder } from "@/lib/orders";

/** Update the current user's profile. */
export async function updateProfile(input: unknown): Promise<{ ok: boolean; message?: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Not authenticated" };

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.errors[0]?.message || "Invalid input" };

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone ?? null,
      image: parsed.data.image ?? null,
      locale: parsed.data.locale ?? undefined,
    },
  });

  revalidatePath("/account");
  return { ok: true };
}

/** Change the current user's password. */
export async function changePassword(input: unknown): Promise<{ ok: boolean; message?: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Not authenticated" };

  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.errors[0]?.message || "Invalid input" };

  const match = await compare(parsed.data.currentPassword, user.password ?? "");
  if (!match) return { ok: false, message: "Current password is incorrect" };

  const hashed = await hash(parsed.data.newPassword, 12);
  await prisma.user.update({ where: { id: user.id }, data: { password: hashed } });

  return { ok: true };
}

/** Create or update an address. */
export async function saveAddress(input: unknown, id?: string): Promise<{ ok: boolean; message?: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Not authenticated" };

  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.errors[0]?.message || "Invalid input" };

  const count = await prisma.address.count({ where: { userId: user.id } });
  if (!id && count >= 10) return { ok: false, message: "Address limit reached (10)" };

  const isDefault = parsed.data.isDefault || count === 0;
  const data = {
    userId: user.id,
    fullName: parsed.data.fullName,
    addressLine1: parsed.data.addressLine1,
    addressLine2: parsed.data.addressLine2 ?? null,
    city: parsed.data.city,
    state: parsed.data.state ?? null,
    country: parsed.data.country,
    postalCode: parsed.data.postalCode ?? null,
    phone: parsed.data.phone ?? null,
  };

  if (id) {
    await prisma.address.update({ where: { id, userId: user.id }, data });
  } else {
    await prisma.address.create({ data: { ...data, isDefault } });
  }

  if (isDefault) {
    await prisma.address.updateMany({ where: { userId: user.id, id: { not: id ?? "" } }, data: { isDefault: false } });
  }

  revalidatePath("/account/addresses");
  return { ok: true };
}

/** Delete an address. */
export async function deleteAddress(id: string): Promise<{ ok: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false };
  await prisma.address.delete({ where: { id, userId: user.id } });
  revalidatePath("/account/addresses");
  return { ok: true };
}

/** Mark notifications as read. */
export async function markNotificationsRead(): Promise<{ ok: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false };
  await prisma.notification.updateMany({ where: { userId: user.id, isRead: false }, data: { isRead: true } });
  revalidatePath("/account/notifications");
  return { ok: true };
}

/** Reorder all items from a previous order. */
export async function reorder(orderId: string): Promise<{ ok: boolean; orderNumber?: string; message?: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Not authenticated" };

  const prev = await prisma.order.findFirst({ where: { id: orderId, userId: user.id }, include: { items: true } });
  if (!prev) return { ok: false, message: "Order not found" };

  const products = await prisma.product.findMany({
    where: { id: { in: prev.items.map((i) => i.productId).filter((id): id is string => Boolean(id)) }, status: "ACTIVE" },
    include: { images: { orderBy: { position: "asc" }, take: 1 } },
  });
  if (products.length === 0) return { ok: false, message: "No available items to reorder" };

  const items = prev.items
    .filter((i) => products.some((p) => p.id === i.productId))
    .map((i) => {
      const product = products.find((p) => p.id === i.productId)!;
      const price = Number(product.flashDealPrice ?? product.price);
      return {
        productId: product.id,
        quantity: Math.min(i.quantity, product.stock),
        price,
        name: product.name,
        sku: product.sku,
        image: product.images[0]?.url ?? null,
      };
    })
    .filter((i) => i.quantity > 0);

  if (items.length === 0) return { ok: false, message: "All items are out of stock" };

  const subtotal = items.reduce((a, i) => a + i.price * i.quantity, 0);
  const shippingAddress = (prev.shippingAddress ?? {}) as Record<string, unknown>;

  const order = await placeOrder({
    email: user.email,
    name: user.name,
    phone: user.phone,
    userId: user.id,
    items,
    shippingAddress,
    shippingMethod: "Standard Delivery",
    shippingCost: Number(prev.shippingCost),
    paymentMethod: "COD",
    subtotal,
    discount: 0,
    tax: Number(prev.tax),
    total: subtotal + Number(prev.shippingCost) + Number(prev.tax),
  });

  return { ok: true, orderNumber: order.orderNumber };
}
