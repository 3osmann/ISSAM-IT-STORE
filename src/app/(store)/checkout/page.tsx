"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Banknote, Loader2, Lock, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useCart } from "@/components/providers/cart-provider";
import { useSettings } from "@/components/providers/settings-provider";
import { useT } from "@/components/providers/locale-provider";
import { useSession } from "next-auth/react";
import { Price } from "@/components/store/price";
import { checkoutSchema } from "@/lib/validations";

export default function CheckoutPage() {
  const t = useT();
  const router = useRouter();
  const { data: session } = useSession();
  const { items, subtotal, clearCart } = useCart();
  const { settings } = useSettings();
  const [submitting, setSubmitting] = useState(false);

  const shippingCfg = settings?.shipping as { methods?: { name: string; price: number; eta: string }[]; freeShippingAbove?: number } | undefined;
  const methods = shippingCfg?.methods ?? [{ name: "Standard Delivery", price: 5, eta: "3-5 days" }];
  const freeShippingAbove = shippingCfg?.freeShippingAbove ?? 0;
  const taxConfig = settings?.taxes as { enabled?: boolean; rate?: number; label?: string } | undefined;
  const paymentCfg = settings?.payment as { cod?: boolean; stripe?: boolean } | undefined;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<z.infer<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      email: session?.user?.email ?? "",
      name: session?.user?.name ?? "",
      country: "Morocco",
      paymentMethod: "cod",
      terms: false,
      shippingMethod: methods[0]?.name,
    },
  });

  const watchPayment = watch("paymentMethod");
  const watchShipping = watch("shippingMethod");
  const method = methods.find((m) => m.name === watchShipping) ?? methods[0];
  const shippingCost = freeShippingAbove && subtotal >= freeShippingAbove ? 0 : method?.price ?? 0;
  const tax = taxConfig?.enabled ? Math.round(subtotal * (taxConfig.rate ?? 0)) / 100 : 0;
  const total = Math.max(0, subtotal + shippingCost + tax);

  // Prefill saved address from session user
  useEffect(() => {
    if (session?.user?.id) {
      const pref = (session.user as Record<string, unknown>).address;
      if (pref && typeof pref === "object") {
        const a = pref as Record<string, unknown>;
        setValue("addressLine1", (a.addressLine1 as string) || "");
        setValue("addressLine2", (a.addressLine2 as string) || "");
        setValue("city", (a.city as string) || "");
        setValue("postalCode", (a.postalCode as string) || "");
        setValue("country", (a.country as string) || "Morocco");
        setValue("phone", (a.phone as string) || "");
      }
    }
  }, [session, setValue]);

  useEffect(() => {
    if (items.length === 0 && !submitting) {
      // Allow navigation but don't hard-redirect during submit
    }
  }, [items, submitting]);

  async function onSubmit(values: z.infer<typeof checkoutSchema>) {
    if (items.length === 0) {
      toast.error(t("cart.empty"));
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, options: i.options })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || t("errors.generic"));
        return;
      }
      clearCart();
      router.push(`/checkout/success?order=${data.orderNumber}`);
    } catch {
      toast.error(t("errors.generic"));
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0 && !submitting) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-muted">
          <Lock className="h-12 w-12 text-muted-foreground" />
        </div>
        <h1 className="font-heading text-2xl font-bold">{t("cart.empty")}</h1>
        <Button asChild className="mt-8">
          <Link href="/products">{t("cart.startShopping")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-2 font-heading text-3xl font-bold">{t("checkout.title")}</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        {session?.user ? `Hi ${session.user.name}!` : t("checkout.guestNote")}
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Contact */}
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card space-y-4 p-6">
            <h2 className="font-heading text-lg font-bold">{t("checkout.customerInfo")}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">{t("checkout.email")} *</Label>
                <Input id="email" type="email" autoComplete="email" {...register("email")} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">{t("checkout.fullName")} *</Label>
                <Input id="name" autoComplete="name" {...register("name")} />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">{t("checkout.phone")} *</Label>
                <Input id="phone" type="tel" autoComplete="tel" {...register("phone")} />
                {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
              </div>
            </div>
          </motion.section>

          {/* Shipping address */}
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-card space-y-4 p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold">
              <Truck className="h-5 w-5 text-primary" /> {t("checkout.shippingAddress")}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="addressLine1">{t("checkout.address1")} *</Label>
                <Input id="addressLine1" autoComplete="address-line1" {...register("addressLine1")} />
                {errors.addressLine1 && <p className="text-xs text-destructive">{errors.addressLine1.message}</p>}
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="addressLine2">{t("checkout.address2")}</Label>
                <Input id="addressLine2" autoComplete="address-line2" {...register("addressLine2")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">{t("checkout.city")} *</Label>
                <Input id="city" autoComplete="address-level2" {...register("city")} />
                {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">{t("checkout.state")}</Label>
                <Input id="state" autoComplete="address-level1" {...register("state")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postalCode">{t("checkout.postalCode")}</Label>
                <Input id="postalCode" autoComplete="postal-code" {...register("postalCode")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">{t("checkout.country")} *</Label>
                <Input id="country" autoComplete="country-name" {...register("country")} />
                {errors.country && <p className="text-xs text-destructive">{errors.country.message}</p>}
              </div>
            </div>
            {session?.user && (
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <Checkbox {...register("saveAddress")} />
                Save this address to my account
              </label>
            )}
          </motion.section>

          {/* Shipping method */}
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card space-y-4 p-6">
            <h2 className="font-heading text-lg font-bold">{t("checkout.shippingMethod")}</h2>
            <RadioGroup value={watchShipping} onValueChange={(v) => setValue("shippingMethod", v)}>
              {methods.map((m) => (
                <label key={m.name} className="flex cursor-pointer items-center justify-between rounded-xl border p-4 transition hover:border-primary/50 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5">
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value={m.name} />
                    <div>
                      <p className="font-medium">{m.name}</p>
                      <p className="text-xs text-muted-foreground">{m.eta}</p>
                    </div>
                  </div>
                  <span className="font-semibold">{m.price === 0 ? t("common.free") : <Price value={m.price} />}</span>
                </label>
              ))}
            </RadioGroup>
          </motion.section>

          {/* Payment */}
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card space-y-4 p-6">
            <h2 className="font-heading text-lg font-bold">{t("checkout.paymentMethod")}</h2>
            <RadioGroup value={watchPayment} onValueChange={(v) => setValue("paymentMethod", v as "cod")}>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border p-4 transition hover:border-primary/50 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5">
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="cod" />
                  <div>
                    <p className="font-medium">{t("checkout.cod")}</p>
                    <p className="text-xs text-muted-foreground">{t("checkout.codHint")}</p>
                  </div>
                </div>
                <Banknote className="h-5 w-5 text-muted-foreground" />
              </label>
              {paymentCfg?.stripe !== false && (
                <label className="flex cursor-pointer items-center justify-between rounded-xl border p-4 opacity-60 transition hover:border-primary/50">
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="stripe" disabled />
                    <div>
                      <p className="font-medium">{t("checkout.card")}</p>
                      <p className="text-xs text-muted-foreground">{t("checkout.cardHint")}</p>
                    </div>
                  </div>
                  <Lock className="h-5 w-5 text-muted-foreground" />
                </label>
              )}
            </RadioGroup>

            <div className="space-y-2">
              <Label htmlFor="notes">{t("checkout.orderNotes")}</Label>
              <Textarea id="notes" rows={3} placeholder="Delivery instructions, special requests…" {...register("notes")} />
            </div>
          </motion.section>
        </div>

        {/* Summary */}
        <div className="h-fit">
          <div className="glass-card space-y-4 p-6 lg:sticky lg:top-24">
            <h2 className="font-heading text-lg font-bold">{t("checkout.orderSummary")}</h2>

            <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.productId} className="flex items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image || "/placeholder.png"} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
                    <span className="absolute -right-0 -top-0 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                      {item.quantity}
                    </span>
                  </div>
                  <p className="flex-1 truncate text-sm">{item.name}</p>
                  <Price value={item.price * item.quantity} className="text-sm font-semibold" />
                </div>
              ))}
            </div>

            <Separator />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("common.subtotal")}</span>
                <Price value={subtotal} />
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("common.shipping")}</span>
                <span>{shippingCost === 0 ? <span className="font-semibold text-emerald-600">{t("common.free")}</span> : <Price value={shippingCost} />}</span>
              </div>
              {tax > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{taxConfig?.label ?? "Tax"}</span>
                  <span><Price value={tax} /></span>
                </div>
              )}
            </div>

            <Separator />

            <div className="flex justify-between text-lg font-bold">
              <span>{t("common.total")}</span>
              <Price value={total} className="text-primary" />
            </div>

            <label className="flex items-start gap-2 text-xs text-muted-foreground">
              <Checkbox {...register("terms")} />
              <span>{t("checkout.terms")}</span>
            </label>
            {errors.terms && <p className="text-xs text-destructive">{errors.terms.message}</p>}

            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              {submitting ? t("checkout.processing") : t("checkout.placeOrder")}
            </Button>
            <p className="text-center text-xs text-muted-foreground">🔒 SSL Secured &amp; Encrypted</p>
          </div>
        </div>
      </form>
    </div>
  );
}
