"use client";

import { motion } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageSelector } from "@/components/layout/language-selector";
import { SearchDialog } from "@/components/layout/search-dialog";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useCart } from "@/components/providers/cart-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { useFlyToCart } from "@/components/animations/add-to-cart-animation";
import { initials } from "@/lib/utils";

type NavItem = { label: string; url: string };

export function HeaderClient({
  logo,
  logoDark,
  siteName,
  navItems,
}: {
  logo?: string | null;
  logoDark?: string | null;
  siteName: string;
  navItems: NavItem[];
}) {
  const { t } = useLocale();
  const { count, setOpen } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { data: session } = useSession();
  const { registerCartButton } = useFlyToCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 border-b bg-background/70 backdrop-blur-xl">
        <div className="container-tight flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Menu">
              <Menu className="h-5 w-5" />
            </Button>
            <Logo logo={logo} logoDark={logoDark} name={siteName} />
          </div>

          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <Link
                key={item.url}
                href={item.url}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <Button variant="ghost" size="icon" onClick={() => setSearchOpen(true)} aria-label="Search" className="hidden sm:inline-flex">
              <Search className="h-5 w-5" />
            </Button>
            <LanguageSelector />
            <ThemeToggle />

            <Button variant="ghost" size="icon" className="relative" asChild aria-label="Wishlist">
              <Link href="/wishlist">
                <Heart className="h-5 w-5" />
                {wishlistCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground"
                  >
                    {wishlistCount}
                  </motion.span>
                )}
              </Link>
            </Button>

            <Button variant="ghost" size="icon" className="relative" onClick={() => setOpen(true)} aria-label="Cart" ref={(el) => registerCartButton(el)}>
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 18 }}
                  className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-r from-primary to-accent px-1 text-[10px] font-bold text-white"
                >
                  {count}
                </motion.span>
              )}
            </Button>

            {session?.user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="ml-1 rounded-full ring-primary/30 transition-shadow hover:ring-2" aria-label="Account">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={session.user.image || undefined} />
                      <AvatarFallback>{initials(session.user.name || "U")}</AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="truncate">{session.user.name}</div>
                    <div className="text-xs font-normal text-muted-foreground">{session.user.email}</div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/account">{t("account.dashboard")}</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/account/orders">{t("account.orders")}</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/account/wishlist">{t("account.wishlist")}</Link>
                  </DropdownMenuItem>
                  {(session.user.role === "ADMIN" || session.user.role === "MANAGER") && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/admin" className="font-semibold text-primary">{t("admin.dashboard")}</Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive" onClick={() => signOutAction()}>
                    {t("common.logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="ghost" size="icon" className="ml-1 hidden sm:inline-flex" asChild aria-label="Login">
                <Link href="/auth/login">
                  <User className="h-5 w-5" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} links={navItems} />
    </>
  );
}

function signOutAction() {
  import("next-auth/react").then(({ signOut }) => signOut({ callbackUrl: "/" }));
}
