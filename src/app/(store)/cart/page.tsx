"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/components/providers/cart-provider";
import { useT } from "@/components/providers/locale-provider";
import { useSettings } from "@/components/providers/settings-provider";
import { Price } from "@/components/store/price";

export default function CartPage() {
  const t = useT();
  const router = useRouter();
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const { settings } = useSettings();
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);

  const shipping = settings?.shipping as { methods?: { name: string; price: number; eta: string }[]; freeShippingAbove?: number } | undefined;
  const freeShippingAbove = shipping?.freeShippingAbove ?? 0;
  const methods = shipping?.methods ?? [];
  const shippingCost = methods.find((m) => m.price === 0)?.price ?? methods[0]?.price ?? 0;
  const effectiveShipping = freeShippingAbove && subtotal >= freeShippingAbove ? 0 : shippingCost;

  const taxConfig = settings?.taxes as { enabled?: boolean; rate?: number } | undefined;
  const tax = taxConfig?.enabled ? Math.round(subtotal * (taxConfig.rate ?? 0)) / 100 : 0;
  const discount = appliedCoupon ? subtotal * 0.1 : 0;
  const total = Math.max(0, subtotal - discount + effectiveShipping + tax);

  if (!items.length) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-muted">
            <ShoppingBag className="h-12 w-12 text-muted-foreground" />
          </div>
        </motion.div>
        <h1 className="font-heading text-2xl font-bold">{t("cart.empty")}</h1>
        <p className="mt-2 max-w-sm text-muted-foreground">{t("cart.emptyHint")}</p>
        <Button asChild className="mt-8" size="lg">
          <Link href="/products">
            {t("cart.startShopping")} <ArrowRight className="ms-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-heading text-3xl font-bold">{t("common.cart")}</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item, i) => (
            <motion.div
              key={item.productId}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card flex gap-4 p-4 sm:gap-6"
            >
              <Link href={`/product/${item.slug}`} className="shrink-0">
                <div className="h-24 w-24 overflow-hidden rounded-xl bg-muted sm:h-28 sm:w-28">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image || "/placeholder.png"} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
                </div>
              </Link>

              <div className="flex flex-1 flex-col justify-between gap-2">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link href={`/product/${item.slug}`} className="font-semibold hover:text-primary">
                      {item.name}
                    </Link>
                    <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                      <Price value={item.price} compareAt={item.compareAtPrice} />
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(item.productId)}
                    className="text-muted-foreground transition hover:text-destructive"
                    aria-label={t("cart.removeItem")}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-full border">
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="p-2 text-muted-foreground hover:text-foreground"
                      aria-label="Decrease"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      className="p-2 text-muted-foreground hover:text-foreground disabled:opacity-30"
                      aria-label="Increase"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <Price value={item.price * item.quantity} className="text-base font-bold" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Order summary */}
        <div className="h-fit">
          <div className="glass-card space-y-4 p-6">
            <h2 className="font-heading text-lg font-bold">{t("cart.orderSummary")}</h2>

            <div className="flex gap-2">
              <Input
                placeholder={t("cart.couponPlaceholder")}
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
              />
              <Button
                variant="outline"
                onClick={() => {
                  if (coupon.trim()) {
                    setAppliedCoupon(coupon.trim());
                    setCoupon("");
                  }
                }}
              >
                {t("cart.applyCoupon")}
              </Button>
            </div>
            {appliedCoupon && (
              <p className="text-xs font-medium text-emerald-600">
                {t("cart.couponApplied")}: <span className="uppercase">{appliedCoupon}</span> (-10%)
              </p>
            )}

            <Separator />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("common.subtotal")}</span>
                <Price value={subtotal} />
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>{t("common.discount")}</span>
                  <span>-{discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("common.shipping")}</span>
                <span>{effectiveShipping === 0 ? <span className="font-semibold text-emerald-600">{t("common.free")}</span> : `$${effectiveShipping.toFixed(2)}`}</span>
              </div>
              {tax > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{(taxConfig as { label?: string } | undefined)?.label ?? "Tax"}</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
              )}
            </div>

            <Separator />

            <div className="flex justify-between text-lg font-bold">
              <span>{t("common.total")}</span>
              <Price value={total} className="text-primary" />
            </div>

            {freeShippingAbove > 0 && subtotal < freeShippingAbove && (
              <p className="rounded-lg bg-primary/10 px-3 py-2 text-xs text-primary">
                {t("cart.freeShippingNote").replace("{amount}", `$${(freeShippingAbove - subtotal).toFixed(2)}`)}
              </p>
            )}

            <Button
              className="w-full"
              size="lg"
              onClick={() => router.push("/checkout")}
            >
              {t("checkout.secureCheckout")} <ArrowRight className="ms-2 h-4 w-4" />
            </Button>
            <Button asChild variant="ghost" className="w-full">
              <Link href="/products">{t("common.continueShopping")}</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
