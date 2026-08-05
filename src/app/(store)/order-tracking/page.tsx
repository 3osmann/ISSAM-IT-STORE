"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Loader2, PackageSearch, Truck } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Price } from "@/components/store/price";
import { useT } from "@/components/providers/locale-provider";
import { orderStatusBadge } from "@/lib/utils";

const trackSchema = z.object({ order: z.string().min(3), email: z.string().email() });

type TrackedOrder = {
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items: { name: string; image: string | null; quantity: number; price: number }[];
  history: { status: string; note: string | null; changedAt: string }[];
};

const STEPS = ["PENDING", "CONFIRMED", "PREPARING", "SHIPPING", "DELIVERED"];

function TrackContent() {
  const t = useT();
  const searchParams = useSearchParams();
  const [result, setResult] = useState<TrackedOrder | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof trackSchema>>({
    resolver: zodResolver(trackSchema),
    defaultValues: {
      order: searchParams.get("order") ?? "",
      email: searchParams.get("email") ?? "",
    },
  });

  async function onSubmit(values: z.infer<typeof trackSchema>) {
    setLoading(true);
    setNotFound(false);
    setResult(null);
    try {
      const res = await fetch(`/api/orders?order=${encodeURIComponent(values.order)}&email=${encodeURIComponent(values.email)}`);
      if (res.ok) {
        setResult(await res.json());
      } else {
        setNotFound(true);
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }

  const currentIndex = result ? STEPS.indexOf(result.status) : -1;
  const cancelled = result && (result.status === "CANCELLED" || result.status === "REFUNDED");

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-primary">
          <Truck className="h-8 w-8" />
        </div>
        <h1 className="font-heading text-3xl font-bold">{t("order.tracking")}</h1>
        <p className="mt-2 text-muted-foreground">{t("order.trackingHint")}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="glass-card mt-10 space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>{t("order.orderNumber")}</Label>
            <Input placeholder="ISSAM-2026-0001" {...register("order")} />
            {errors.order && <p className="text-xs text-destructive">{errors.order.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>{t("checkout.email")}</Label>
            <Input type="email" placeholder="you@example.com" {...register("email")} />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <PackageSearch className="h-4 w-4" />}
          {t("order.track")}
        </Button>
      </form>

      {notFound && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 rounded-2xl border border-destructive/30 bg-destructive/10 p-6 text-center text-sm font-medium text-destructive">
          {t("order.notFound")}
        </motion.div>
      )}

      {result && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card mt-8 p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="font-mono text-lg font-bold">#{result.orderNumber}</p>
              <p className="text-xs text-muted-foreground">
                {t("order.placeOn").replace("{date}", new Date(result.createdAt).toLocaleDateString())}
              </p>
            </div>
            <Badge variant={orderStatusBadge(result.status)} className="px-3 py-1">
              {result.status.replace(/_/g, " ").toLowerCase()}
            </Badge>
          </div>

          {!cancelled && (
            <div className="mb-6 flex items-center">
              {STEPS.map((step, i) => {
                const done = i <= currentIndex;
                return (
                  <div key={step} className="relative flex flex-1 flex-col items-center">
                    {i > 0 && <div className={`absolute right-1/2 top-2.5 h-0.5 w-full ${done ? "bg-primary" : "bg-muted"}`} />}
                    <div className={`relative z-10 h-5 w-5 rounded-full border-2 ${done ? "border-primary bg-primary" : "border-muted bg-background"}`} />
                    <p className={`mt-2 text-[10px] font-medium ${done ? "text-primary" : "text-muted-foreground"}`}>{step.charAt(0) + step.slice(1).toLowerCase()}</p>
                  </div>
                );
              })}
            </div>
          )}

          {result.history.length > 0 && (
            <div className="space-y-2 border-t pt-4">
              {result.history.map((h, i) => (
                <div key={i} className="flex items-start gap-2 text-sm">
                  <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${h.status === result.status ? "bg-primary" : "bg-muted"}`} />
                  <div>
                    <p className="font-medium">{h.status.replace(/_/g, " ").toLowerCase()}</p>
                    {h.note && <p className="text-xs text-muted-foreground">{h.note}</p>}
                    <p className="text-xs text-muted-foreground">{new Date(h.changedAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 space-y-2 border-t pt-4">
            {result.items.map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image || "/placeholder.png"} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
                </div>
                <p className="flex-1">{item.name} × {item.quantity}</p>
                <Price value={Number(item.price) * item.quantity} />
              </div>
            ))}
            <div className="flex justify-between border-t pt-2 font-bold">
              <span>{t("common.total")}</span>
              <Price value={result.total} className="text-primary" />
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default function OrderTrackingPage() {
  return (
    <Suspense>
      <TrackContent />
    </Suspense>
  );
}
