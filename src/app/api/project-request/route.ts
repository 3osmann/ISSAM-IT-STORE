import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { projectRequestSchema } from "@/lib/validations";
import { rateLimit, ipKey } from "@/lib/rate-limit";
import { sendEmail, projectRequestNotificationEmail } from "@/lib/email/templates";
import { notifyOwner, whatsappMessages } from "@/lib/whatsapp";

/** POST /api/project-request — submit a development project request. */
export async function POST(req: Request) {
  const allowed = await rateLimit(ipKey(req, "project-request"), 3, 60_000);
  if (!allowed) return NextResponse.json({ message: "Too many requests." }, { status: 429 });

  try {
    const body = await req.json();
    const parsed = projectRequestSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ message: "Please fill in all required fields." }, { status: 400 });

    const { name, email, phone, projectType, budget, message } = parsed.data;
    const projectLabel = projectType.charAt(0).toUpperCase() + projectType.slice(1);

    await prisma.contactMessage.create({
      data: {
        name,
        email,
        phone: phone || null,
        subject: `[PROJECT REQUEST] ${projectLabel}${budget ? ` — Budget: ${budget}` : ""}`,
        message,
      },
    });

    const storeEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@issamitstore.com";
    const tpl = projectRequestNotificationEmail({ name, email, phone: phone || "", projectType: projectLabel, budget: budget || "", message });
    await sendEmail(storeEmail, tpl.subject, tpl.html);
    await notifyOwner(whatsappMessages.projectRequest({ name, email, phone: phone || "", projectType: projectLabel, budget: budget || "", message }));

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ message: "Something went wrong." }, { status: 500 });
  }
}
