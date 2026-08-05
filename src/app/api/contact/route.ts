import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactSchema } from "@/lib/validations";
import { rateLimit, ipKey } from "@/lib/rate-limit";
import { sendEmail, contactNotificationEmail } from "@/lib/email/templates";

/** POST /api/contact — submit a contact message. */
export async function POST(req: Request) {
  const allowed = await rateLimit(ipKey(req, "contact"), 3, 60_000);
  if (!allowed) return NextResponse.json({ message: "Too many requests." }, { status: 429 });

  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ message: "Please fill in all required fields." }, { status: 400 });

    const { name, email, phone, subject, message } = parsed.data;
    await prisma.contactMessage.create({ data: { name, email, phone: phone || null, subject, message } });

    const storeEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@issamitstore.com";
    const tpl = contactNotificationEmail({ name, email, phone: phone || "", subject: subject || "", message });
    await sendEmail(storeEmail, tpl.subject, tpl.html);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ message: "Something went wrong." }, { status: 500 });
  }
}
