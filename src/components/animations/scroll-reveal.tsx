"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useProductAnimation } from "@/hooks/useProductAnimation";
import { scrollRevealVariants, staggerContainerVariants, staggerItemVariants } from "@/lib/animations/variants";

export type ScrollRevealPreset = "a" | "b" | "c" | "d" | "e";

/**
 * Single-element scroll reveal. Presets:
 *   a — fade + slide up     b — fade + scale
 *   c — slide from left     d — slide from right
 *   e — 3D rotate
 */
export function ScrollReveal({
  children,
  className,
  preset = "a",
  delay = 0,
  amount = 0.2,
}: {
  children: ReactNode;
  className?: string;
  preset?: ScrollRevealPreset;
  delay?: number;
  amount?: number;
}) {
  const { settings, reduced, features } = useProductAnimation();
  if (!features.scrollReveal) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      variants={scrollRevealVariants(settings, preset, { reduced })}
      transition={delay ? { delay } : undefined}
    >
      {children}
    </motion.div>
  );
}

/** Staggered scroll-reveal group — children should be <ScrollRevealItem />. */
export function ScrollRevealGroup({ children, className }: { children: ReactNode; className?: string }) {
  const { settings, reduced, features } = useProductAnimation();
  if (!features.scrollReveal) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={staggerContainerVariants(settings, { reduced })}
    >
      {children}
    </motion.div>
  );
}

export function ScrollRevealItem({ children, className }: { children: ReactNode; className?: string }) {
  const { settings, reduced, features } = useProductAnimation();
  if (!features.scrollReveal) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} variants={staggerItemVariants(settings, { reduced })}>
      {children}
    </motion.div>
  );
}
