"use server";

import { randomBytes } from "crypto";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema, forgotPasswordSchema, resetPasswordSchema } from "@/lib/validations";
import { sendEmail, passwordResetEmail, emailVerificationEmail } from "@/lib/email/templates";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

/** Register a new customer account. */
export async function registerCustomer(input: unknown): Promise<{ ok: boolean; message?: string; email?: string }> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.errors[0]?.message || "Invalid input" };
  }
  const { name, email, password, phone } = parsed.data;
  const normalized = email.toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email: normalized } });
  if (existing) return { ok: false, message: "An account with this email already exists." };

  const hashed = await hash(password, 12);
  const user = await prisma.user.create({
    data: {
      name,
      email: normalized,
      password: hashed,
      phone: phone || null,
      emailVerified: null,
    },
  });

  // Verification token
  const token = randomBytes(32).toString("hex");
  await prisma.verificationToken.create({
    data: { identifier: normalized, token, expires: new Date(Date.now() + 24 * 60 * 60 * 1000) },
  });

  const tpl = emailVerificationEmail(name, `${APP_URL}/api/auth/verify?token=${token}&email=${encodeURIComponent(normalized)}`);
  await sendEmail(normalized, tpl.subject, tpl.html);

  return { ok: true, email: normalized };
}

/** Send a password reset link. */
export async function requestPasswordReset(input: unknown): Promise<{ ok: boolean; message?: string }> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid email address." };

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  // Always succeed to avoid leaking which emails exist
  if (user) {
    const token = randomBytes(32).toString("hex");
    await prisma.passwordResetToken.create({
      data: { email, token, expires: new Date(Date.now() + 60 * 60 * 1000) },
    });
    const tpl = passwordResetEmail(user.name, `${APP_URL}/auth/reset-password?token=${token}`);
    await sendEmail(email, tpl.subject, tpl.html);
  }

  return { ok: true };
}

/** Complete a password reset. */
export async function resetPassword(input: unknown): Promise<{ ok: boolean; message?: string }> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.errors[0]?.message || "Invalid input" };

  const { token, password } = parsed.data;
  const record = await prisma.passwordResetToken.findUnique({ where: { token } });
  if (!record || record.used || record.expires < new Date()) {
    return { ok: false, message: "This reset link is invalid or has expired." };
  }

  const hashed = await hash(password, 12);
  await prisma.$transaction([
    prisma.user.update({ where: { email: record.email }, data: { password: hashed } }),
    prisma.passwordResetToken.update({ where: { token }, data: { used: true } }),
  ]);

  return { ok: true };
}

/** Resend email verification link. */
export async function resendVerification(email: string): Promise<{ ok: boolean }> {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user || user.emailVerified) return { ok: false };

  const token = randomBytes(32).toString("hex");
  await prisma.verificationToken.create({
    data: { identifier: email.toLowerCase(), token, expires: new Date(Date.now() + 24 * 60 * 60 * 1000) },
  });
  const tpl = emailVerificationEmail(user.name, `${APP_URL}/api/auth/verify?token=${token}&email=${encodeURIComponent(email.toLowerCase())}`);
  await sendEmail(email, tpl.subject, tpl.html);
  return { ok: true };
}
