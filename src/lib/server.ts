import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/types";

/**
 * Server-side helpers — current session/user, protected routes.
 */

export async function getSession() {
  return getServerSession(authOptions);
}

/** Get the current user record (with DB) or null. */
export async function getCurrentUser() {
  const session = await getSession();
  if (!session?.user?.email) return null;
  return prisma.user.findUnique({
    where: { email: session.user.email },
    include: { addresses: true },
  });
}

/** Redirect to login if unauthenticated. */
export async function requireUser() {
  const session = await getSession();
  if (!session?.user) redirect("/auth/login?callbackUrl=/account");
  return session;
}

/** Redirect to admin login if not an admin. */
export async function requireAdmin() {
  const session = await getSession();
  if (!session?.user || !["ADMIN", "MANAGER"].includes(session.user.role)) {
    redirect("/auth/login?callbackUrl=/admin");
  }
  return session;
}

/** Resolve a locale from a search/query param with safe fallback. */
export function resolveLocale(locale?: string | null): Locale {
  return locale === "fr" || locale === "ar" || locale === "en" ? locale : "en";
}
