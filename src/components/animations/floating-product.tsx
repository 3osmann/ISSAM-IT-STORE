"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useProductAnimation } from "@/hooks/useProductAnimation";
import { floatingKeyframes } from "@/lib/animations/variants";

/**
 * Featured product "floating in space" effect — gentle vertical bob with a
 * slight rotation, looping forever. Disabled for reduced motion or when the
 * admin turns floating off.
 */
export function FloatingProduct({ children, className, speed = 5 }: { children: ReactNode; className?: string; speed?: number }) {
  const { settings, reduced, features } = useProductAnimation();
  if (!features.floating) return <div className={className}>{children}</div>;
  const kf = floatingKeyframes(settings, { reduced });
  return (
    <motion.div
      className={className}
      animate={{ y: kf.y, rotate: kf.rotate }}
      transition={{ repeat: Infinity, duration: reduced ? 0 : speed, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}
