"use server";

import { revalidatePath } from "next/cache";
import { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin, getCurrentUser } from "@/lib/server";
import {
  productSchema,
  couponSchema,
  categorySchema,
  brandSchema,
  blogPostSchema,
  pageSchema,
  testimonialSchema,
  faqSchema,
} from "@/lib/validations";
import { updateSetting, getSettings, getSetting } from "@/lib/settings";
import { updateOrderStatus } from "@/lib/orders";
import { slugify } from "@/lib/utils";

async function assertAdmin() {
  const user = await getCurrentUser();
  if (!user || !["ADMIN", "MANAGER"].includes(user.role)) throw new Error("Unauthorized");
  return user;
}

async function audit(action: string, entity: string, entityId: string, meta?: unknown) {
  const user = await getCurrentUser().catch(() => null);
  await prisma.auditLog.create({ data: { action, entity, entityId, meta: meta as Prisma.InputJsonValue, userId: user?.id } });
}

// ------------------------------------------------------------------
// PRODUCTS
// ------------------------------------------------------------------

export async function saveProduct(input: unknown, id?: string): Promise<{ ok: boolean; message?: string; id?: string }> {
  await assertAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.errors[0]?.message || "Invalid product data" };

  const d = parsed.data;
  const data: Prisma.ProductUncheckedCreateInput = {
    name: d.name,
    slug: slugify(d.slug || d.name),
    shortDescription: d.shortDescription ?? null,
    description: d.description ?? null,
    sku: d.sku,
    price: new Prisma.Decimal(d.price),
    compareAtPrice: d.compareAtPrice ? new Prisma.Decimal(d.compareAtPrice) : null,
    cost: d.cost ? new Prisma.Decimal(d.cost) : null,
    stock: d.stock,
    lowStockThreshold: d.lowStockThreshold,
    status: d.status as never,
    categoryId: d.categoryId || null,
    brandId: d.brandId || null,
    isFeatured: d.isFeatured ?? false,
    isBestSeller: d.isBestSeller ?? false,
    isNewArrival: d.isNewArrival ?? false,
    isFlashDeal: d.isFlashDeal ?? false,
    flashDealPrice: d.flashDealPrice ? new Prisma.Decimal(d.flashDealPrice) : null,
    warranty: d.warranty ?? null,
    seoTitle: d.seoTitle ?? null,
    seoDescription: d.seoDescription ?? null,
  };

  const extra = input as { attributes?: { name: string; value: string }[] };
  const attributes = (extra.attributes ?? []).filter((a) => a.name && a.value);

  try {
    if (id) {
      await prisma.product.update({
        where: { id },
        data: {
          ...data,
          images: {
            deleteMany: {},
            create: ((d.images ?? []) as { url: string }[])
              .filter((i) => i.url)
              .map((img, i) => ({ url: img.url, position: i })),
          },
          attributes: { deleteMany: {}, create: attributes },
        },
      });
      await audit("product.update", "Product", id);
      return { ok: true, id };
    } else {
      const product = await prisma.product.create({
        data: {
          ...data,
          images: { create: ((d.images ?? []) as { url: string }[]).filter((i) => i.url).map((img, i) => ({ url: img.url, position: i })) },
          attributes: { create: attributes },
        },
      });
      await audit("product.create", "Product", product.id);
      return { ok: true, id: product.id };
    }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed to save product" };
  }
}

export async function deleteProduct(id: string): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.product.delete({ where: { id } });
  await audit("product.delete", "Product", id);
  revalidatePath("/admin/products");
  return { ok: true };
}

export async function toggleProductFlag(id: string, flag: "isFeatured" | "isBestSeller" | "isNewArrival" | "isFlashDeal" | "status"): Promise<{ ok: boolean }> {
  await assertAdmin();
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return { ok: false };
  await prisma.product.update({
    where: { id },
    data: flag === "status" ? { status: product.status === "ACTIVE" ? "DRAFT" : "ACTIVE" } : { [flag]: !product[flag] },
  });
  revalidatePath("/admin/products");
  return { ok: true };
}

// ------------------------------------------------------------------
// CATEGORIES
// ------------------------------------------------------------------

export async function saveCategory(input: unknown, id?: string): Promise<{ ok: boolean; message?: string }> {
  await assertAdmin();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.errors[0]?.message || "Invalid data" };
  const d = parsed.data;
  const data = {
    name: d.name,
    slug: slugify(d.slug || d.name),
    description: d.description ?? null,
    image: d.image ?? null,
    icon: d.icon ?? null,
    isFeatured: d.isFeatured ?? false,
    parentId: d.parentId || null,
    sortOrder: d.sortOrder ?? 0,
  };
  try {
    if (id) await prisma.category.update({ where: { id }, data });
    else await prisma.category.create({ data });
    revalidatePath("/admin/categories");
    return { ok: true };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed" };
  }
}

export async function deleteCategory(id: string): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
  return { ok: true };
}

// ------------------------------------------------------------------
// BRANDS
// ------------------------------------------------------------------

export async function saveBrand(input: unknown, id?: string): Promise<{ ok: boolean; message?: string }> {
  await assertAdmin();
  const parsed = brandSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.errors[0]?.message || "Invalid data" };
  const d = parsed.data;
  const data = {
    name: d.name,
    slug: slugify(d.slug || d.name),
    logo: d.logo ?? null,
    description: d.description ?? null,
    isFeatured: d.isFeatured ?? false,
  };
  try {
    if (id) await prisma.brand.update({ where: { id }, data });
    else await prisma.brand.create({ data });
    revalidatePath("/admin/brands");
    return { ok: true };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed" };
  }
}

export async function deleteBrand(id: string): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.brand.delete({ where: { id } });
  revalidatePath("/admin/brands");
  return { ok: true };
}

// ------------------------------------------------------------------
// COUPONS
// ------------------------------------------------------------------

export async function saveCoupon(input: unknown, id?: string): Promise<{ ok: boolean; message?: string }> {
  await assertAdmin();
  const parsed = couponSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.errors[0]?.message || "Invalid data" };
  const d = parsed.data;
  const data = {
    code: d.code.toUpperCase(),
    type: d.type,
    value: new Prisma.Decimal(d.value),
    minOrder: d.minOrder ? new Prisma.Decimal(d.minOrder) : null,
    maxDiscount: d.maxDiscount ? new Prisma.Decimal(d.maxDiscount) : null,
    usageLimit: d.usageLimit ?? null,
    isActive: d.isActive ?? true,
    expiresAt: d.expiresAt ?? null,
  };
  try {
    if (id) await prisma.coupon.update({ where: { id }, data });
    else await prisma.coupon.create({ data });
    revalidatePath("/admin/coupons");
    return { ok: true };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed" };
  }
}

export async function deleteCoupon(id: string): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.coupon.delete({ where: { id } });
  revalidatePath("/admin/coupons");
  return { ok: true };
}

// ------------------------------------------------------------------
// ORDERS
// ------------------------------------------------------------------

export async function updateOrderStatusAction(orderId: string, status: OrderStatus, note?: string): Promise<{ ok: boolean; message?: string }> {
  const user = await assertAdmin();
  try {
    await updateOrderStatus(orderId, status, note, user.id);
    revalidatePath("/admin/orders");
    return { ok: true };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed" };
  }
}

// ------------------------------------------------------------------
// SETTINGS
// ------------------------------------------------------------------

export async function updateSettingsSection(key: string, value: unknown): Promise<{ ok: boolean; message?: string }> {
  await assertAdmin();
  try {
    // Keep a backup of the previous logos so the admin can restore them later.
    if (key === "site" && typeof value === "object" && value !== null) {
      const current = await getSetting<{ logo?: string | null; logoDark?: string | null }>("site");
      (value as Record<string, unknown>).previousLogo = current.logo ?? null;
      (value as Record<string, unknown>).previousLogoDark = current.logoDark ?? null;
    }
    await updateSetting(key, value);
    revalidatePath("/admin/settings");
    return { ok: true };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed" };
  }
}

export async function saveMenuItems(items: Array<{ id?: string; label: string; url: string; location: string; sortOrder: number; icon?: string | null }>): Promise<{ ok: boolean }> {
  await assertAdmin();
  const kept = items.filter((i) => i.label && i.url);
  await prisma.menuItem.deleteMany({ where: { location: { in: [...new Set(kept.map((i) => i.location))] } } });
  for (const [i, item] of kept.entries()) {
    await prisma.menuItem.create({ data: { label: item.label, url: item.url, icon: item.icon ?? null, location: item.location, sortOrder: item.sortOrder ?? i } });
  }
  revalidatePath("/");
  return { ok: true };
}

// ------------------------------------------------------------------
// CMS: PAGES, BLOG, TESTIMONIALS, FAQ, MEDIA, MESSAGES, REVIEWS
// ------------------------------------------------------------------

export async function savePage(input: unknown, id?: string): Promise<{ ok: boolean; message?: string }> {
  await assertAdmin();
  const parsed = pageSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.errors[0]?.message || "Invalid data" };
  const d = parsed.data;
  const data = { title: d.title, slug: slugify(d.slug || d.title), content: d.content ?? null, contentHtml: d.contentHtml ?? null, isActive: d.isActive ?? true, seoTitle: d.seoTitle ?? null, seoDescription: d.seoDescription ?? null };
  try {
    if (id) await prisma.page.update({ where: { id }, data });
    else await prisma.page.create({ data });
    revalidatePath("/admin/pages");
    return { ok: true };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed" };
  }
}

export async function deletePage(id: string): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.page.delete({ where: { id } });
  revalidatePath("/admin/pages");
  return { ok: true };
}

export async function saveBlogPost(input: unknown, id?: string): Promise<{ ok: boolean; message?: string }> {
  await assertAdmin();
  const parsed = blogPostSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.errors[0]?.message || "Invalid data" };
  const d = parsed.data;
  const data = {
    title: d.title,
    slug: slugify(d.slug || d.title),
    excerpt: d.excerpt ?? null,
    content: d.content,
    coverImage: d.coverImage ?? null,
    author: d.author ?? null,
    tags: d.tags ?? [],
    published: d.published ?? true,
    categoryId: d.categoryId || null,
    seoTitle: d.seoTitle ?? null,
    seoDescription: d.seoDescription ?? null,
  };
  try {
    if (id) await prisma.blogPost.update({ where: { id }, data });
    else await prisma.blogPost.create({ data });
    revalidatePath("/admin/blog");
    return { ok: true };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed" };
  }
}

export async function deleteBlogPost(id: string): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.blogPost.delete({ where: { id } });
  revalidatePath("/admin/blog");
  return { ok: true };
}

export async function saveTestimonial(input: unknown, id?: string): Promise<{ ok: boolean; message?: string }> {
  await assertAdmin();
  const parsed = testimonialSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.errors[0]?.message || "Invalid data" };
  const d = parsed.data;
  const data = { name: d.name, role: d.role ?? null, content: d.content, rating: d.rating, image: d.image ?? null, isActive: d.isActive ?? true, sortOrder: d.sortOrder ?? 0 };
  try {
    if (id) await prisma.testimonial.update({ where: { id }, data });
    else await prisma.testimonial.create({ data });
    revalidatePath("/admin/testimonials");
    return { ok: true };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed" };
  }
}

export async function deleteTestimonial(id: string): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.testimonial.delete({ where: { id } });
  revalidatePath("/admin/testimonials");
  return { ok: true };
}

export async function saveFaq(input: unknown, id?: string): Promise<{ ok: boolean; message?: string }> {
  await assertAdmin();
  const parsed = faqSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.errors[0]?.message || "Invalid data" };
  const d = parsed.data;
  const data = { question: d.question, answer: d.answer, category: d.category ?? null, isActive: d.isActive ?? true, sortOrder: d.sortOrder ?? 0 };
  try {
    if (id) await prisma.faq.update({ where: { id }, data });
    else await prisma.faq.create({ data });
    revalidatePath("/admin/faq");
    return { ok: true };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Failed" };
  }
}

export async function deleteFaq(id: string): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.faq.delete({ where: { id } });
  revalidatePath("/admin/faq");
  return { ok: true };
}

export async function addMediaAsset(url: string, name?: string, type = "image"): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.mediaAsset.create({ data: { url, name: name || url.split("/").pop() || "asset", type } });
  revalidatePath("/admin/media");
  return { ok: true };
}

export async function deleteMediaAsset(id: string): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.mediaAsset.delete({ where: { id } });
  revalidatePath("/admin/media");
  return { ok: true };
}

export async function toggleMessageRead(id: string): Promise<{ ok: boolean }> {
  await assertAdmin();
  const msg = await prisma.contactMessage.findUnique({ where: { id } });
  await prisma.contactMessage.update({ where: { id }, data: { isRead: !msg?.isRead } });
  revalidatePath("/admin/messages");
  return { ok: true };
}

export async function deleteMessage(id: string): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.contactMessage.delete({ where: { id } });
  revalidatePath("/admin/messages");
  return { ok: true };
}

export async function setReviewStatus(id: string, status: "APPROVED" | "REJECTED" | "PENDING"): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.review.update({ where: { id }, data: { status: status as never } });
  revalidatePath("/admin/reviews");
  return { ok: true };
}

export async function deleteReview(id: string): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.review.delete({ where: { id } });
  revalidatePath("/admin/reviews");
  return { ok: true };
}

export async function deleteSubscriber(id: string): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.newsletterSubscriber.delete({ where: { id } });
  revalidatePath("/admin/subscribers");
  return { ok: true };
}

export async function setCustomerStatus(id: string, isActive: boolean): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.user.update({ where: { id }, data: { isActive } });
  revalidatePath("/admin/customers");
  return { ok: true };
}

export async function createAnnouncement(text: string, link?: string | null): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.announcementBar.create({ data: { text, link: link || null } });
  revalidatePath("/");
  return { ok: true };
}

export async function updateAnnouncement(id: string, data: { text?: string; link?: string | null; isActive?: boolean }): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.announcementBar.update({ where: { id }, data: { text: data.text, link: data.link, isActive: data.isActive } });
  revalidatePath("/");
  return { ok: true };
}

export async function deleteAnnouncement(id: string): Promise<{ ok: boolean }> {
  await assertAdmin();
  await prisma.announcementBar.delete({ where: { id } });
  revalidatePath("/");
  return { ok: true };
}
