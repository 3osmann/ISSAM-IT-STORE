"use client";

import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";
import { useProductAnimation } from "@/hooks/useProductAnimation";
import {
  entranceVariants,
  staggerContainerVariants,
  staggerItemVariants,
  hoverLift,
  hoverTap,
  scrollRevealVariants,
  springTransition,
  timingTransition,
} from "@/lib/animations/variants";

/**
 * Reusable Framer Motion primitives for page transitions, scroll reveals,
 * staggered lists and hover effects. Every primitive reads the resolved
 * animation settings (admin-configurable) and honours reduced motion.
 */

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6 } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export const slideLeft: Variants = {
  hidden: { opacity: 0, x: 40 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export const slideRight: Variants = {
  hidden: { opacity: 0, x: -40 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

type RevealPreset = "a" | "b" | "c" | "d" | "e";

type MotionProps = {
  children: ReactNode;
  className?: string;
  variants?: Variants;
  preset?: RevealPreset;
  delay?: number;
  whileHover?: unknown;
  whileTap?: unknown;
  viewport?: { once?: boolean; margin?: string };
};

/** Scroll-reveal wrapper — settings-driven fade/slide/scale/3D presets. */
export function Reveal({ children, className, variants, preset = "a", delay = 0, viewport }: MotionProps) {
  const { settings, reduced, features } = useProductAnimation();
  const resolved = variants ?? scrollRevealVariants(settings, preset, { reduced });
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView={features.scrollReveal ? "visible" : undefined}
      viewport={viewport ?? { once: true, margin: "-60px" }}
      variants={resolved}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

/** Staggered list container — children should be <StaggerItem />. */
export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  const { settings, reduced, features } = useProductAnimation();
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView={features.scrollReveal ? "visible" : undefined}
      viewport={{ once: true, margin: "-40px" }}
      variants={staggerContainerVariants(settings, { reduced })}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  const { settings, reduced } = useProductAnimation();
  return (
    <motion.div className={className} variants={staggerItemVariants(settings, { reduced })}>
      {children}
    </motion.div>
  );
}

/** Interactive hover/tap wrapper. */
export function Interactive({ children, className }: { children: ReactNode; className?: string }) {
  const { settings, reduced, features } = useProductAnimation();
  return (
    <motion.div
      className={className}
      whileHover={features.hover ? hoverLift(settings, { reduced }) : undefined}
      whileTap={{ scale: 0.97 }}
      transition={springTransition(settings, { reduced })}
    >
      {children}
    </motion.div>
  );
}

/** Page transition wrapper. */
export function PageTransition({ children }: { children: ReactNode }) {
  const { settings, reduced, features } = useProductAnimation();
  return (
    <motion.div
      initial={features.pageTransitions ? { opacity: 0, y: reduced ? 0 : 12 } : false}
      animate={features.pageTransitions ? { opacity: 1, y: 0 } : undefined}
      exit={features.pageTransitions ? { opacity: 0, y: reduced ? 0 : -12 } : undefined}
      transition={timingTransition(settings, { reduced })}
    >
      {children}
    </motion.div>
  );
}

export { motion };
export { entranceVariants };
