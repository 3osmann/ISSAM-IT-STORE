"use client";

import { usePathname } from "next/navigation";

export function AdminHeader() {
  const pathname = usePathname();
  const title = pathname
    .split("/")
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" / ") || "Dashboard";

  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 px-4 py-3 backdrop-blur sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="ml-10 font-heading text-lg font-bold sm:ml-0">{title}</h1>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span className="hidden sm:inline">ISSAM IT STORE · Control Center</span>
        </div>
      </div>
    </header>
  );
}
