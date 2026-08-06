"use client";

import { usePathname } from "next/navigation";

const ALLOWED_PREFIXES = ["/admin", "/auth", "/api"];

/**
 * Full-screen maintenance mode for storefront routes.
 * Admin (/admin), auth (/auth) and API (/api) routes keep working normally.
 */
export function MaintenanceGate({
  enabled,
  message,
  siteName,
  children,
}: {
  enabled: boolean;
  message: string;
  siteName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAllowed = ALLOWED_PREFIXES.some((p) => pathname.startsWith(p));

  if (enabled && !isAllowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-8 text-center">
        <div className="glass-card max-w-md p-10">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-3xl">
            🔧
          </div>
          <h1 className="font-heading text-2xl font-bold">{siteName}</h1>
          <p className="mt-3 text-muted-foreground">{message}</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
