"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/providers/cart-provider";
import { useT } from "@/components/providers/locale-provider";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export function CartDrawer() {
  const { items, count, subtotal, isOpen, setOpen, removeItem, updateQuantity, isHydrated } = useCart();
  const t = useT();

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[80]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-background shadow-2xl"
            dir="ltr"
          >
            <div className="flex items-center justify-between border-b p-5">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-primary" />
                <h2 className="font-heading text-lg font-semibold">
                  {t("common.cart")}
                  {count > 0 && <span className="ml-1 text-sm text-muted-foreground">({count})</span>}
                </h2>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close">
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {!isHydrated ? (
                <div className="space-y-4">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex gap-4">
                      <div className="h-20 w-20 animate-pulse rounded-xl bg-muted" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
                        <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                    <ShoppingBag className="h-9 w-9 text-muted-foreground" />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-semibold">{t("cart.empty")}</h3>
                  <p className="mt-1 max-w-[240px] text-sm text-muted-foreground">{t("cart.emptyHint")}</p>
                  <Button className="mt-6" onClick={() => setOpen(false)}>
                    <Link href="/products">{t("cart.startShopping")}</Link>
                  </Button>
                </div>
              ) : (
                <ul className="space-y-4">
                  <AnimatePresence>
                    {items.map((item) => (
                      <motion.li
                        key={item.productId}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        className="flex gap-3"
                      >
                        <Link href={`/product/${item.slug}`} onClick={() => setOpen(false)}>
                          <Image
                            src={item.image || "/placeholder.png"}
                            alt={item.name}
                            width={80}
                            height={80}
                            className="h-20 w-20 rounded-xl object-cover"
                          />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link href={`/product/${item.slug}`} onClick={() => setOpen(false)} className="line-clamp-2 text-sm font-medium hover:text-primary">
                            {item.name}
                          </Link>
                          <p className="mt-0.5 text-sm font-semibold">{formatCurrency(item.price)}</p>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center gap-1 rounded-full border px-1">
                              <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="rounded-full p-1 hover:bg-muted">
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                              <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="rounded-full p-1 hover:bg-muted">
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <button
                              onClick={() => removeItem(item.productId)}
                              className="rounded-full p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                              aria-label="Remove"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {isHydrated && items.length > 0 && (
              <div className="border-t p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{t("cart.orderSummary")}</span>
                  <span className="font-heading text-xl font-bold">{formatCurrency(subtotal)}</span>
                </div>
                <Separator className="mb-4" />
                <Link href="/checkout">
                  <Button className="w-full" size="lg" onClick={() => setOpen(false)}>
                    {t("checkout.title")} →
                  </Button>
                </Link>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
