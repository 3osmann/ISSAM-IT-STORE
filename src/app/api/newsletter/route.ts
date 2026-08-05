import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { newsletterSchema } from "@/lib/validations";
import { rateLimit, ipKey } from "@/lib/rate-limit";
import { sendEmail, newsletterWelcomeEmail } from "@/lib/email/templates";

/** POST /api/newsletter — subscribe a new email. */
export async function POST(req: Request) {
  const allowed = await rateLimit(ipKey(req, "newsletter"), 5, 60_000);
  if (!allowed) return NextResponse.json({ message: "Too many requests." }, { status: 429 });

  try {
    const body = await req.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ message: "Invalid email address." }, { status: 400 });

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ message: "This email is already subscribed." }, { status: 409 });

    await prisma.newsletterSubscriber.create({ data: { email } });
    const tpl = newsletterWelcomeEmail();
    await sendEmail(email, tpl.subject, tpl.html);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ message: "Something went wrong." }, { status: 500 });
  }
}
