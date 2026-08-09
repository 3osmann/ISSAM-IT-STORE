/**
 * WhatsApp integration via Meta Cloud API.
 * Sends messages to customers and notifies the store owner.
 */
import type { Order, OrderItem } from "@prisma/client";

const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN || "";
const PHONE_ID = process.env.WHATSAPP_PHONE_ID || "";
const OWNER_PHONE = process.env.WHATSAPP_BUSINESS_PHONE || "";
const API_URL = process.env.WHATSAPP_API_URL || "https://graph.facebook.com/v21.0";

/** Normalize a phone number to E.164 (only digits, + prefix). */
function normalizePhone(phone: string): string {
  let digits = phone.replace(/[^0-9]/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (!digits.startsWith("0") && digits.length <= 12) return `+${digits}`;
  if (digits.startsWith("0")) digits = digits.replace(/^0/, "212");
  return `+${digits}`;
}

export async function sendWhatsApp(to: string, text: string): Promise<{ ok: boolean; skipped?: boolean }> {
  if (!ACCESS_TOKEN || !PHONE_ID) {
    console.warn("[whatsapp] not configured — skipping message to", to);
    return { ok: false, skipped: true };
  }
  try {
    const res = await fetch(`${API_URL}/${PHONE_ID}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: normalizePhone(to),
        type: "text",
        text: { body: text },
      }),
    });
    if (!res.ok) {
      console.error("[whatsapp] API error", res.status, await res.text());
      return { ok: false };
    }
    return { ok: true };
  } catch (err) {
    console.error("[whatsapp] send failed:", err);
    return { ok: false };
  }
}

function fmt(n: number | string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(n));
}

export const whatsappMessages = {
  orderConfirmation(order: Order & { items: OrderItem[] }): string {
    const first = order.items[0];
    const count = order.items.reduce((a, i) => a + i.quantity, 0);
    return `🛒 *Order Confirmed — ${process.env.APP_NAME || "ISSAM IT STORE"}*\n\n` +
      `Order: *#${order.orderNumber}*\n` +
      `${first ? `Product: ${first.name}${count > 1 ? ` (+${count - 1} more)` : ""}\n` : ""}` +
      `Total: *${fmt(Number(order.total))}*\n` +
      `Payment: ${order.paymentMethod === "COD" ? "Cash on Delivery 💵" : order.paymentMethod}\n\n` +
      `We'll notify you as soon as it ships. Thank you for shopping with us! 🚀`;
  },
  shippingUpdate(order: { orderNumber: string }): string {
    return `🚚 *Shipping Update*\n\nGood news! Your order *#${order.orderNumber}* is on its way. Track it anytime at ${process.env.NEXT_PUBLIC_APP_URL}/order-tracking.`;
  },
  delivered(order: { orderNumber: string }): string {
    return `📦 *Delivered*\n\nYour order *#${order.orderNumber}* has been delivered. Enjoy! If you have any questions, we're here 24/7.`;
  },
  newOrderAdmin(order: Order & { items: OrderItem[] }): string {
    const items = order.items.map((i) => `• ${i.name} × ${i.quantity}`).join("\n");
    return `🔔 *NEW ORDER #${order.orderNumber}*\n\n${items}\n\nTotal: *${fmt(Number(order.total))}*\nCustomer: ${order.name || "Guest"} (${order.email})\nPhone: ${order.phone || "—"}\nPayment: ${order.paymentMethod}`;
  },
  cancelledOrderAdmin(order: { orderNumber: string; name?: string | null }): string {
    return `❌ *Order Cancelled* #${order.orderNumber}\n\nCustomer: ${order.name || "Guest"}. Please process the refund if already paid.`;
  },
  lowStockAlert(items: Array<{ name: string; stock: number; sku?: string | null }>): string {
    const lines = items.map((i) => `• ${i.name} (SKU: ${i.sku || "—"}) — only ${i.stock} left`).join("\n");
    return `⚠️ *LOW STOCK ALERT*\n\nThe following products are low on stock:\n\n${lines}\n\nPlease restock soon!`;
  },
  projectRequest(input: { name: string; email: string; phone?: string | null; projectType: string; budget?: string | null; message: string }): string {
    return `💻 *NEW PROJECT REQUEST*\n\n` +
      `From: *${input.name}* (${input.email})\n` +
      `Phone: ${input.phone || "—"}\n` +
      `Type: *${input.projectType}*\n` +
      `Budget: ${input.budget || "—"}\n\n` +
      `Description:\n${input.message}`;
  },
};

/** Safe wrapper to notify the store owner. */
export async function notifyOwner(text: string): Promise<{ ok: boolean; skipped?: boolean }> {
  if (!OWNER_PHONE) return { ok: false, skipped: true };
  return sendWhatsApp(OWNER_PHONE, text);
}
