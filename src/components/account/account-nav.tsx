"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import {
  Bell,
  Download,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  Star,
  Heart,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useT } from "@/components/providers/locale-provider";
import type { Session } from "next-auth";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/account", labelKey: "account.dashboard", icon: LayoutDashboard, exact: true },
  { href: "/account/orders", labelKey: "account.orders", icon: Package },
  { href: "/account/wishlist", labelKey: "account.wishlist", icon: Heart },
  { href: "/account/reviews", labelKey: "account.reviews", icon: Star },
  { href: "/account/addresses", labelKey: "account.addresses", icon: MapPin },
  { href: "/account/notifications", labelKey: "account.notifications", icon: Bell },
  { href: "/account/invoices", labelKey: "account.invoices", icon: Download },
] as const;

export function AccountNav({ user }: { user: Session["user"] }) {
  const pathname = usePathname();
  const t = useT();

  return (
    <aside className="h-fit">
      <div className="glass-card mb-6 flex items-center gap-4 p-5">
        <Avatar className="h-14 w-14">
          <AvatarImage src={user.image ?? undefined} />
          <AvatarFallback className="bg-primary/10 font-heading text-lg font-bold text-primary">
            {(user.name || "U").charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-heading font-bold">{user.name || "Customer"}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
      </div>

      <nav className="glass-card flex flex-col gap-1 p-2">
        {LINKS.map((link) => {
          const active = ("exact" in link && link.exact) ? pathname === link.href : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                active ? "bg-primary text-primary-foreground shadow-glow" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <link.icon className="h-4 w-4" />
              {t(link.labelKey)}
            </Link>
          );
        })}
        <Separator className="my-1" />
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4" />
          {t("auth.signOut")}
        </button>
      </nav>
    </aside>
  );
}
