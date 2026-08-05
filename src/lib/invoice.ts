import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { Order, OrderItem } from "@prisma/client";

/**
 * PDF invoice generator using pdf-lib (pure JS, works in Node/Edge).
 */
const BLUE = rgb(0.14, 0.39, 0.92);
const DARK = rgb(0.06, 0.09, 0.16);
const GRAY = rgb(0.39, 0.45, 0.56);
const LIGHT = rgb(0.95, 0.96, 0.98);

export async function generateInvoicePdf(order: Order & { items: OrderItem[] }): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const { height, width } = page.getSize();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const money = (n: number | string) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: order.currency || "USD" }).format(Number(n));

  let y = height - 60;

  // Header bar
  page.drawRectangle({ x: 0, y: height - 120, width, height: 120, color: BLUE });
  page.drawText(process.env.APP_NAME || "ISSAM IT STORE", { x: 40, y: height - 80, size: 24, font: bold, color: rgb(1, 1, 1) });
  page.drawText("Premium Technology, Delivered", { x: 40, y: height - 100, size: 10, font, color: rgb(0.75, 0.86, 1) });

  page.drawText("INVOICE", { x: width - 180, y: height - 80, size: 20, font: bold, color: rgb(1, 1, 1) });
  page.drawText(`#${order.orderNumber}`, { x: width - 180, y: height - 100, size: 10, font, color: rgb(0.75, 0.86, 1) });

  y = height - 160;
  page.drawText(`Billed to:`, { x: 40, y, size: 10, font: bold, color: GRAY });
  const ship = order.shippingAddress as { fullName?: string; addressLine1?: string; city?: string; country?: string; phone?: string } | null;
  y -= 16;
  page.drawText(ship?.fullName || order.name || "—", { x: 40, y, size: 12, font: bold, color: DARK });
  y -= 16;
  if (ship?.addressLine1) page.drawText(ship.addressLine1, { x: 40, y, size: 10, font, color: DARK });
  y -= 14;
  if (ship?.city) page.drawText(`${ship.city}${ship.country ? `, ${ship.country}` : ""}`, { x: 40, y, size: 10, font, color: DARK });
  y -= 14;
  page.drawText(order.email, { x: 40, y, size: 10, font, color: DARK });

  // Meta
  page.drawText(`Date: ${new Date(order.createdAt).toLocaleDateString("en-US", { dateStyle: "long" })}`, { x: width - 200, y: height - 160, size: 10, font, color: GRAY });
  page.drawText(`Status: ${order.status}`, { x: width - 200, y: height - 176, size: 10, font, color: GRAY });
  page.drawText(`Payment: ${order.paymentMethod}`, { x: width - 200, y: height - 192, size: 10, font, color: GRAY });

  // Items header
  y = height - 260;
  page.drawRectangle({ x: 40, y: y - 6, width: width - 80, height: 26, color: LIGHT });
  page.drawText("ITEM", { x: 52, y, size: 10, font: bold, color: DARK });
  page.drawText("QTY", { x: width - 220, y, size: 10, font: bold, color: DARK });
  page.drawText("PRICE", { x: width - 160, y, size: 10, font: bold, color: DARK });
  page.drawText("TOTAL", { x: width - 100, y, size: 10, font: bold, color: DARK });
  y -= 34;

  for (const item of order.items) {
    const name = item.name.length > 48 ? `${item.name.slice(0, 48)}…` : item.name;
    page.drawText(name, { x: 52, y, size: 10, font, color: DARK });
    page.drawText(String(item.quantity), { x: width - 215, y, size: 10, font, color: DARK });
    page.drawText(money(Number(item.price)), { x: width - 160, y, size: 10, font, color: DARK });
    page.drawText(money(Number(item.price) * item.quantity), { x: width - 105, y, size: 10, font: bold, color: DARK });
    y -= 26;
  }

  // Totals
  y -= 20;
  const row = (label: string, value: string, boldRow = false) => {
    page.drawText(label, { x: width - 220, y, size: 11, font: boldRow ? bold : font, color: DARK });
    page.drawText(value, { x: width - 105, y, size: 11, font: boldRow ? bold : font, color: boldRow ? BLUE : DARK });
    y -= 22;
  };
  page.drawRectangle({ x: 40, y: y - 110, width: width - 80, height: 1, color: LIGHT });
  row("Subtotal", money(Number(order.subtotal)));
  if (Number(order.discount) > 0) row("Discount", `-${money(Number(order.discount))}`);
  row("Shipping", Number(order.shippingCost) > 0 ? money(Number(order.shippingCost)) : "Free");
  row("Tax", money(Number(order.tax)));
  row("TOTAL", money(Number(order.total)), true);

  page.drawText(`Payment: ${order.paymentMethod} — ${order.paymentStatus}`, { x: 40, y: y - 40, size: 10, font, color: GRAY });
  page.drawText(`Thank you for shopping with ${process.env.APP_NAME || "ISSAM IT STORE"}!`, { x: 40, y: y - 56, size: 10, font: bold, color: BLUE });

  const bytes = await pdfDoc.save();
  return Buffer.from(bytes);
}
