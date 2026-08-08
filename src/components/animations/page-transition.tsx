"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useProductAnimation } from "@/hooks/useProductAnimation";

/**
 * Short, fast page transitions for storefront routes.
 * Keyed by pathname so navigation fades between pages; disabled for
 * reduced-motion users or when the admin disables page transitions.
 */
export function PageTransitions({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { features, reduced } = useProductAnimation();

  if (!features.pageTransitions) return <>{children}</>;

  return (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: reduced ? 0 : 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: reduced ? 0 : -8 }}
        transition={{ duration: reduced ? 0.15 : 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
