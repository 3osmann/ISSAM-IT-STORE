import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/auth/verify?token=&email= — verify a user's email.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  if (!token || !email) {
    return NextResponse.redirect(new URL("/auth/login?error=verify", process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"));
  }

  const record = await prisma.verificationToken.findFirst({ where: { identifier: email, token } });

  if (!record || record.expires < new Date()) {
    return NextResponse.redirect(new URL("/auth/login?error=verify_expired", process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"));
  }

  await prisma.$transaction([
    prisma.user.update({ where: { email }, data: { emailVerified: new Date() } }),
    prisma.verificationToken.delete({ where: { identifier: email, token } }),
  ]);

  return NextResponse.redirect(new URL("/auth/login?verified=1", process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"));
}
