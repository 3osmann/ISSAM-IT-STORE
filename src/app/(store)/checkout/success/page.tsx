"use client";

import { motion } from "framer-motion";
import { CheckCircle2, PackageSearch, Home } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useT } from "@/components/providers/locale-provider";

function SuccessContent() {
  const t = useT();
  const searchParams = useSearchParams();
  const order = searchParams.get("order") || "";

  return (
    <div className="flex flex-col items-center justify-center py-28 text-center">
      <motion.div
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
        className="mb-8"
      >
        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-emerald-500/10 ring-8 ring-emerald-500/10">
          <CheckCircle2 className="h-14 w-14 text-emerald-500" />
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h1 className="font-heading text-3xl font-bold">{t("checkout.successTitle")}</h1>
        <p className="mt-3 max-w-md text-muted-foreground">{t("checkout.successSubtitle")}</p>

        {order && (
          <div className="mx-auto mt-8 w-fit rounded-2xl border bg-card px-8 py-4">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{t("checkout.orderNumber")}</p>
            <p className="mt-1 font-mono text-2xl font-bold text-primary">{order}</p>
          </div>
        )}

        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/products">
              <Home className="me-2 h-4 w-4" /> {t("checkout.backHome")}
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href={`/order-tracking?order=${order}`}>
              <PackageSearch className="me-2 h-4 w-4" /> {t("checkout.trackOrder")}
            </Link>
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense>
      <SuccessContent />
    </Suspense>
  );
}
