"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useProductAnimation } from "@/hooks/useProductAnimation";

/**
 * Optional continuous 3D rotation for hero / featured / showcase products.
 * Only used in showcase contexts — regular product cards never rotate.
 * Disabled on low-end devices and for reduced motion.
 */
export function ProductShowcase({ children, className }: { children: ReactNode; className?: string }) {
  const { settings, features } = useProductAnimation();
  if (!features.rotation) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      style={{ transformStyle: "preserve-3d", perspective: 1000 }}
      animate={{ rotateY: 360 }}
      transition={{ repeat: Infinity, duration: settings.rotationSpeed, ease: "linear" }}
    >
      {children}
    </motion.div>
  );
}
