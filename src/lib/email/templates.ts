import nodemailer from "nodemailer";
import type { Order, OrderItem } from "@prisma/client";

/**
 * Email service — Nodemailer SMTP with beautiful HTML templates.
 * All template functions return an object {subject, html}.
 */

const SMTP_HOST = process.env.SMTP_HOST || "smtp.gmail.com";
const SMTP_PORT = Number(process.env.SMTP_PORT || 587);
const SMTP_SECURE = process.env.SMTP_SECURE === "true";
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASS = process.env.SMTP_PASS || "";
const SMTP_FROM = process.env.SMTP_FROM || "ISSAM IT STORE <no-reply@issamitstore.com>";
const APP_NAME = process.env.APP_NAME || "ISSAM IT STORE";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_SECURE,
  auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
});

function layout(body: string, title: string): string {
  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 10px 40px rgba(2,6,23,.08);">
          <tr>
            <td style="background:#2563eb;padding:28px 36px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:24px;letter-spacing:1px;">${APP_NAME}</h1>
              <p style="margin:6px 0 0;color:#bfdbfe;font-size:13px;">Premium Technology, Delivered</p>
            </td>
          </tr>
          <tr>
            <td style="padding:36px 40px;color:#0f172a;">
              ${body}
            </td>
          </tr>
          <tr>
            <td style="background:#0f172a;padding:22px 36px;text-align:center;color:#94a3b8;font-size:12px;">
              © ${new Date().getFullYear()} ${APP_NAME} · <a href="${APP_URL}" style="color:#60a5fa;text-decoration:none;">${APP_URL.replace(/^https?:\/\//, "")}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;"><tr><td style="border-radius:12px;background:#2563eb;padding:14px 32px;"><a href="${href}" style="color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;display:inline-block;">${label}</a></td></tr></table>`;
}

function price(n: string | number): string {
  const v = Number(n);
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(v);
}

export async function sendEmail(to: string, subject: string, html: string): Promise<{ ok: boolean; skipped?: boolean }> {
  if (!SMTP_USER) {
    console.warn("[email] SMTP not configured — skipping send to", to);
    return { ok: false, skipped: true };
  }
  try {
    await transporter.sendMail({ from: SMTP_FROM, to, subject, html });
    return { ok: true };
  } catch (err) {
    console.error("[email] send failed:", err);
    return { ok: false };
  }
}

// ------------------------------------------------------------------
// TEMPLATES
// ------------------------------------------------------------------

export function orderConfirmationEmail(order: Order & { items: OrderItem[] }): { subject: string; html: string } {
  const itemsHtml = order.items
    .map(
      (i) => `<tr>
        <td style="padding:12px 0;border-bottom:1px solid #e2e8f0;">
          <div style="font-weight:600;font-size:14px;">${i.name}</div>
          <div style="color:#64748b;font-size:12px;">Qty: ${i.quantity} × ${price(Number(i.price))}</div>
        </td>
        <td style="text-align:right;padding:12px 0;border-bottom:1px solid #e2e8f0;font-weight:600;">${price(Number(i.price) * i.quantity)}</td>
      </tr>`
    )
    .join("");
  const body = `
    <h2 style="margin:0 0 8px;font-size:20px;">Thank you for your order! 🎉</h2>
    <p style="color:#64748b;margin:0 0 20px;">Your order <strong style="color:#0f172a;">#${order.orderNumber}</strong> has been received and is being processed.</p>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:20px;margin:20px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${itemsHtml}</table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:14px;font-size:14px;">
        <tr><td style="color:#64748b;padding:4px 0;">Subtotal</td><td style="text-align:right;padding:4px 0;">${price(Number(order.subtotal))}</td></tr>
        <tr><td style="color:#64748b;padding:4px 0;">Shipping</td><td style="text-align:right;padding:4px 0;">${Number(order.shippingCost) > 0 ? price(Number(order.shippingCost)) : "Free"}</td></tr>
        <tr><td style="color:#64748b;padding:4px 0;">Tax</td><td style="text-align:right;padding:4px 0;">${price(Number(order.tax))}</td></tr>
        <tr><td style="padding:8px 0 0;font-size:16px;font-weight:700;">Total</td><td style="text-align:right;padding:8px 0 0;font-size:18px;font-weight:700;color:#2563eb;">${price(Number(order.total))}</td></tr>
      </table>
    </div>
    <p style="color:#64748b;font-size:13px;">Payment method: <strong>${order.paymentMethod}</strong><br/>${order.shippingAddress ? `Shipping to: ${(order.shippingAddress as { fullName?: string; addressLine1?: string; city?: string }).fullName}, ${(order.shippingAddress as { addressLine1?: string }).addressLine1}, ${(order.shippingAddress as { city?: string }).city}` : ""}</p>
    ${button(`${APP_URL}/order-tracking?order=${order.orderNumber}&email=${encodeURIComponent(order.email)}`, "Track Your Order")}
  `;
  return { subject: `Order Confirmation #${order.orderNumber} — ${APP_NAME}`, html: layout(body, "Order Confirmation") };
}

export function adminOrderNotificationEmail(order: Order & { items: OrderItem[] }): { subject: string; html: string } {
  const body = `
    <h2 style="margin:0 0 8px;font-size:20px;">🛒 New order received</h2>
    <p style="color:#64748b;margin:0;">Order <strong>#${order.orderNumber}</strong> was just placed.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;font-size:14px;">
      <tr><td style="color:#64748b;padding:4px 0;">Customer</td><td style="text-align:right;padding:4px 0;">${order.name || "—"} (${order.email})</td></tr>
      <tr><td style="color:#64748b;padding:4px 0;">Phone</td><td style="text-align:right;padding:4px 0;">${order.phone || "—"}</td></tr>
      <tr><td style="color:#64748b;padding:4px 0;">Payment</td><td style="text-align:right;padding:4px 0;">${order.paymentMethod} · ${order.paymentStatus}</td></tr>
      <tr><td style="color:#64748b;padding:4px 0;">Total</td><td style="text-align:right;padding:4px 0;font-weight:700;color:#2563eb;">${price(Number(order.total))}</td></tr>
      <tr><td style="color:#64748b;padding:4px 0;">Items</td><td style="text-align:right;padding:4px 0;">${order.items.reduce((a, i) => a + i.quantity, 0)}</td></tr>
    </table>
    ${button(`${APP_URL}/admin/orders/${order.id}`, "Manage Order")}
  `;
  return { subject: `🔔 New Order #${order.orderNumber} — ${APP_NAME}`, html: layout(body, "New Order") };
}

export function orderStatusEmail(order: Order, statusLabel: string): { subject: string; html: string } {
  const body = `
    <h2 style="margin:0 0 8px;font-size:20px;">Your order status has changed</h2>
    <p style="color:#64748b;">Order <strong>#${order.orderNumber}</strong> is now: <span style="font-weight:700;color:#2563eb;text-transform:uppercase;font-size:15px;">${statusLabel}</span></p>
    <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:14px;padding:18px;margin:20px 0;font-size:14px;">
      ${statusLabel.toUpperCase() === "SHIPPING" ? "🚚 Your package is on its way! You will receive a delivery update shortly." : ""}
      ${statusLabel.toUpperCase() === "DELIVERED" ? "📦 Your order has been delivered. Enjoy your new tech!" : ""}
      ${statusLabel.toUpperCase() === "PREPARING" ? "📦 We're carefully packing your order." : ""}
      ${statusLabel.toUpperCase() === "CANCELLED" ? "❌ We're sorry — your order has been cancelled. Refunds are processed within 3-5 business days." : ""}
    </div>
    ${button(`${APP_URL}/order-tracking?order=${order.orderNumber}&email=${encodeURIComponent(order.email)}`, "Track Your Order")}
  `;
  return { subject: `Order #${order.orderNumber} — ${statusLabel}`, html: layout(body, "Order Status") };
}

export function passwordResetEmail(name: string, url: string): { subject: string; html: string } {
  const body = `
    <h2 style="margin:0 0 8px;font-size:20px;">Reset your password</h2>
    <p style="color:#64748b;">Hi ${name}, we received a request to reset your password. This link expires in 1 hour.</p>
    ${button(url, "Reset Password")}
    <p style="color:#94a3b8;font-size:12px;">If you didn't request this, you can safely ignore this email.</p>
  `;
  return { subject: `Reset your password — ${APP_NAME}`, html: layout(body, "Password Reset") };
}

export function emailVerificationEmail(name: string, url: string): { subject: string; html: string } {
  const body = `
    <h2 style="margin:0 0 8px;font-size:20px;">Welcome to ${APP_NAME} 🎉</h2>
    <p style="color:#64748b;">Hi ${name}, please verify your email address to activate your account.</p>
    ${button(url, "Verify Email")}
  `;
  return { subject: `Verify your email — ${APP_NAME}`, html: layout(body, "Verify Email") };
}

export function welcomeEmail(name: string): { subject: string; html: string } {
  const body = `
    <h2 style="margin:0 0 8px;font-size:20px;">Welcome to ${APP_NAME}, ${name}! 🎉</h2>
    <p style="color:#64748b;">Your account is ready. Use code <strong>WELCOME10</strong> for 10% off your first order.</p>
    ${button(`${APP_URL}/products`, "Start Shopping")}
  `;
  return { subject: `Welcome to ${APP_NAME}!`, html: layout(body, "Welcome") };
}

export function newsletterWelcomeEmail(): { subject: string; html: string } {
  const body = `
    <h2 style="margin:0 0 8px;font-size:20px;">You're subscribed! 🚀</h2>
    <p style="color:#64748b;">Thanks for joining the ${APP_NAME} newsletter. You'll get exclusive deals, tech news and early access to flash sales.</p>
    ${button(`${APP_URL}/products`, "Browse the Store")}
  `;
  return { subject: `Welcome to the ${APP_NAME} newsletter`, html: layout(body, "Newsletter") };
}

export const invoiceEmail = orderConfirmationEmail;

export function contactNotificationEmail(input: { name: string; email: string; phone?: string | null; subject: string; message: string }): { subject: string; html: string } {
  const body = `
    <h2 style="margin:0 0 8px;font-size:20px;">💬 New contact message</h2>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;font-size:14px;">
      <tr><td style="color:#64748b;padding:4px 0;">From</td><td style="text-align:right;padding:4px 0;">${input.name} (${input.email})</td></tr>
      <tr><td style="color:#64748b;padding:4px 0;">Phone</td><td style="text-align:right;padding:4px 0;">${input.phone || "—"}</td></tr>
      <tr><td style="color:#64748b;padding:4px 0;">Subject</td><td style="text-align:right;padding:4px 0;">${input.subject}</td></tr>
    </table>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:20px;color:#0f172a;line-height:1.6;">${input.message}</div>
  `;
  return { subject: `💬 New message: ${input.subject} — ${APP_NAME}`, html: layout(body, "New Contact Message") };
}

export function projectRequestNotificationEmail(input: { name: string; email: string; phone?: string | null; projectType: string; budget?: string | null; message: string }): { subject: string; html: string } {
  const body = `
    <h2 style="margin:0 0 8px;font-size:20px;">💻 New project request</h2>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;font-size:14px;">
      <tr><td style="color:#64748b;padding:4px 0;">From</td><td style="text-align:right;padding:4px 0;">${input.name} (${input.email})</td></tr>
      <tr><td style="color:#64748b;padding:4px 0;">Phone / WhatsApp</td><td style="text-align:right;padding:4px 0;">${input.phone || "—"}</td></tr>
      <tr><td style="color:#64748b;padding:4px 0;">Project type</td><td style="text-align:right;padding:4px 0;">${input.projectType}</td></tr>
      <tr><td style="color:#64748b;padding:4px 0;">Budget</td><td style="text-align:right;padding:4px 0;">${input.budget || "—"}</td></tr>
    </table>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:20px;color:#0f172a;line-height:1.6;">${input.message}</div>
  `;
  return { subject: `💻 Project request: ${input.projectType} — ${input.name}`, html: layout(body, "Project Request") };
}
