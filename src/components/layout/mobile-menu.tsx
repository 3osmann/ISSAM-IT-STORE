"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart, User, X } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useLocale } from "@/components/providers/locale-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { initials } from "@/lib/utils";
import { useEffect, useState } from "react";

type MenuLink = { label: string; url: string };

export function MobileMenu({ open, onClose, links }: { open: boolean; onClose: () => void; links: MenuLink[] }) {
  const { t } = useLocale();
  const { data: session } = useSession();
  const { count: wishlistCount } = useWishlist();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-background shadow-2xl"
            dir="ltr"
          >
            <div className="flex items-center justify-between border-b p-4">
              <span className="font-heading text-lg font-bold">
                ISSAM<span className="text-gradient"> IT</span>
              </span>
              <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close menu">
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {session?.user && mounted && (
                <Link href="/account" onClick={onClose} className="mb-4 flex items-center gap-3 rounded-2xl bg-muted/60 p-3">
                  <Avatar>
                    <AvatarImage src={session.user.image || undefined} />
                    <AvatarFallback>{initials(session.user.name || "U")}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold">{session.user.name}</p>
                    <p className="text-xs text-muted-foreground">{t("common.account")}</p>
                  </div>
                </Link>
              )}

              <nav className="space-y-1">
                {links.map((link, i) => (
                  <motion.div key={link.url + i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
                    <Link
                      href={link.url}
                      onClick={onClose}
                      className="flex items-center justify-between rounded-xl px-3 py-3 text-base font-medium transition-colors hover:bg-primary/10 hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <Separator className="my-4" />

              <div className="grid grid-cols-2 gap-2">
                <Link href="/wishlist" onClick={onClose}>
                  <Button variant="outline" className="w-full">
                    <Heart className="h-4 w-4" /> {t("common.wishlist")}
                    {wishlistCount > 0 && <span className="ml-1 rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{wishlistCount}</span>}
                  </Button>
                </Link>
                {session?.user ? (
                  <Button variant="outline" className="w-full" onClick={() => signOut({ callbackUrl: "/" })}>
                    {t("common.logout")}
                  </Button>
                ) : (
                  <Link href="/auth/login" onClick={onClose}>
                    <Button variant="outline" className="w-full">
                      <User className="h-4 w-4" /> {t("common.login")}
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
