import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n";
import { resolveLocale } from "@/lib/server";

export default async function NotFound({ searchParams }: { searchParams?: Promise<{ locale?: string }> }) {
  const sp = (await searchParams) ?? {};
  const locale = resolveLocale(sp.locale);
  const t = await getDictionary(locale);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-primary/10 text-primary">
          <Compass className="h-12 w-12" />
        </div>
      </motion.div>
      <h1 className="font-heading text-6xl font-bold text-primary">404</h1>
      <h2 className="mt-3 font-heading text-2xl font-bold">{t.errors.notFound}</h2>
      <p className="mt-2 max-w-sm text-muted-foreground">{t.errors.notFoundHint}</p>
      <Button asChild className="mt-8" size="lg">
        <Link href="/">
          <ArrowLeft className="me-2 h-4 w-4" /> {t.common.home}
        </Link>
      </Button>
    </div>
  );
}
