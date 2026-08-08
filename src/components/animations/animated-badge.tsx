"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useProductAnimation } from "@/hooks/useProductAnimation";
import { cn } from "@/lib/utils";

type BadgeKind = "none" | "pop" | "pulse" | "glow";

/**
 * Animated badge used for sale/flash/low-stock indicators.
 *  - pop:   one-shot scale pop on mount (discount badges)
 *  - pulse: gentle infinite pulse (flash sale / low stock)
 *  - glow:  soft brand glow pulse (flash sale section accent)
 * Animations are disabled for reduced-motion users.
 */
export function AnimatedBadge({
  children,
  className,
  kind = "pop",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  kind?: BadgeKind;
  delay?: number;
}) {
  const { features, reduced } = useProductAnimation();

  const animate = (() => {
    if (reduced) return undefined;
    switch (kind) {
      case "pop":
        return { scale: [0.5, 1.2, 1] };
      case "pulse":
        return { scale: [1, 1.08, 1] };
      case "glow":
        return { scale: [1, 1.04, 1], boxShadow: ["0 0 0px 0px hsl(var(--brand) / 0)", "0 0 22px 4px hsl(var(--brand) / 0.35)", "0 0 0px 0px hsl(var(--brand) / 0)"] };
      case "none":
      default:
        return undefined;
    }
  })();

  const infinite = kind === "pulse" || kind === "glow";

  return (
    <motion.span
      className={cn("inline-flex", kind === "glow" && features.flashSale && !reduced && "rounded-full", className)}
      initial={animate ? { scale: kind === "pulse" ? 1 : 0.5 } : undefined}
      animate={animate}
      transition={
        animate
          ? infinite
            ? { repeat: Infinity, duration: kind === "glow" ? 2.2 : 1.6, ease: "easeInOut", delay }
            : { duration: 0.45, times: [0, 0.5, 1], delay }
          : undefined
      }
    >
      {children}
    </motion.span>
  );
}
