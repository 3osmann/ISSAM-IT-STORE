"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ logo, logoDark, name, className }: { logo?: string | null; logoDark?: string | null; name: string; className?: string }) {
  if (logo || logoDark) {
    return (
      <Link href="/" className={cn("flex items-center gap-2", className)}>
        {/* Light logo — visible in light mode, hidden in dark mode */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo ?? logoDark ?? ""} alt={name} className="h-9 w-auto object-contain dark:hidden" />
        {/* Dark logo — visible in dark mode only (falls back to light logo) */}
        {logoDark && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoDark} alt={name} className="hidden h-9 w-auto object-contain dark:block" />
        )}
      </Link>
    );
  }

  return (
    <Link href="/" className={cn("group flex items-center gap-2", className)} dir="ltr">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-secondary to-accent text-lg font-black text-white shadow-glow transition-transform group-hover:scale-105">
        I
      </span>
      <span className="font-heading text-lg font-bold tracking-tight sm:text-xl">
        ISSAM<span className="text-gradient"> IT</span>
      </span>
    </Link>
  );
}
