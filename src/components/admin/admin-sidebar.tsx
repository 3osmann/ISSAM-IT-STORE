"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Boxes,
  ClipboardList,
  DollarSign,
  FileText,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Mail,
  Megaphone,
  MessageSquare,
  Newspaper,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tags,
  Truck,
  Users,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/brands", label: "Brands", icon: Tags },
  { href: "/admin/coupons", label: "Coupons", icon: DollarSign },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/subscribers", label: "Subscribers", icon: Megaphone },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/blog", label: "Blog", icon: Newspaper },
  { href: "/admin/pages", label: "Pages", icon: FileText },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquare },
  { href: "/admin/faq", label: "FAQ", icon: LifeBuoy },
  { href: "/admin/media", label: "Media", icon: ImageIcon },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);

  const links = (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
      {NAV.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
              active ? "bg-primary text-primary-foreground shadow-glow" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button onClick={() => setOpen(!open)} className="fixed left-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-xl border bg-background shadow lg:hidden" aria-label="Menu">
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r bg-background lg:flex">
        <SidebarBrand />
        {links}
        <SidebarFooter session={session?.user} />
      </aside>

      {/* Mobile sidebar */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-72 flex-col border-r bg-background">
            <div className="pt-14">
              {links}
            </div>
            <SidebarFooter session={session?.user} />
          </aside>
        </div>
      )}
    </>
  );
}

function SidebarBrand() {
  return (
    <div className="flex items-center gap-3 p-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white shadow-glow">
        <ShoppingBag className="h-5 w-5" />
      </div>
      <div>
        <p className="font-heading font-bold leading-tight">ISSAM IT</p>
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <ShieldCheck className="h-3 w-3" /> Admin Panel
        </p>
      </div>
    </div>
  );
}

function SidebarFooter({ session }: { session: { name?: string | null; email?: string | null; image?: string | null } | undefined }) {
  return (
    <div className="border-t p-4">
      <div className="mb-3 flex items-center gap-3">
        <Avatar className="h-9 w-9">
          <AvatarImage src={session?.image ?? undefined} />
          <AvatarFallback className="bg-primary/10 text-primary">{session?.name?.charAt(0) || "A"}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{session?.name || "Admin"}</p>
          <p className="truncate text-xs text-muted-foreground">{session?.email}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <Link href="/" className="flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium hover:bg-muted">
          <Truck className="h-3 w-3" /> View Store
        </Link>
        <button onClick={() => signOut({ callbackUrl: "/" })} className="flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10">
          <LogOut className="h-3 w-3" /> Logout
        </button>
      </div>
    </div>
  );
}
